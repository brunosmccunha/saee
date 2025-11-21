-- Fix get_user_permissions_audit_report: corrigir colunas de users,
-- usar user_roles_cache para cache de roles e montar profiles/grupos
-- conforme os tipos usados no frontend

DROP FUNCTION IF EXISTS public.get_user_permissions_audit_report(uuid, uuid);

CREATE OR REPLACE FUNCTION public.get_user_permissions_audit_report(
  p_user_id uuid DEFAULT NULL,
  p_group_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_user_email text;
  v_is_admin boolean;
  v_result jsonb;
BEGIN
  -- Verifica permissão: system_admin OU administracao_geral_admin
  v_current_user_email := auth.jwt() ->> 'email';

  v_is_admin := COALESCE(is_system_admin(v_current_user_email), false)
             OR COALESCE(is_administracao_geral_admin(v_current_user_email), false);

  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem visualizar a auditoria de permissões';
  END IF;

  WITH user_data AS (
    SELECT 
      u.id    AS user_id,
      u.email AS user_email,
      u.name  AS user_name,
      u.type  AS user_type
    FROM users u
    WHERE (p_user_id IS NULL OR u.id = p_user_id)
  ),

  -- Cache de roles / flags a partir de user_roles_cache
  cached_roles_data AS (
    SELECT
      urc.user_id,
      COALESCE(urc.roles::text[], ARRAY[]::text[])      AS cached_roles,
      COALESCE(urc.is_system_admin, false)              AS cached_is_system_admin,
      COALESCE(urc.is_clai_admin, false)                AS cached_is_clai_admin,
      COALESCE(urc.is_group_admin, false)               AS cached_is_group_admin,
      urc.updated_at                                    AS cache_updated_at,
      (urc.user_id IS NOT NULL)                         AS has_cache_entry
    FROM user_data ud
    LEFT JOIN user_roles_cache urc ON ud.user_id = urc.user_id
  ),

  -- Dados reais calculados a partir de user_roles
  actual_data AS (
    SELECT
      ud.user_id,
      COALESCE(
        ARRAY_AGG(DISTINCT ur.role::text)
          FILTER (WHERE ur.role IS NOT NULL),
        ARRAY[]::text[]
      )                                                AS actual_roles,
      COALESCE(BOOL_OR(ur.role = 'system_admin'), false)              AS actual_is_system_admin,
      COALESCE(BOOL_OR(ur.role = 'administracao_geral_admin'), false) AS actual_is_clai_admin,
      COALESCE(BOOL_OR(ur.role = 'group_admin'), false)               AS actual_is_group_admin
    FROM user_data ud
    LEFT JOIN user_roles ur ON ur.user_id = ud.user_id
    WHERE (p_group_id IS NULL OR ur.group_id = p_group_id)
    GROUP BY ud.user_id
  ),

  -- Perfis + permissões detalhados
  user_profiles_detail AS (
    SELECT
      ud.user_id,
      COUNT(DISTINCT p.id)                                           AS profile_count,
      COALESCE(
        JSONB_AGG(
          DISTINCT JSONB_BUILD_OBJECT(
            'id', p.id,
            'name', p.name,
            'group_id', g.id,
            'group_name', g.name,
            'is_system_profile', p.is_system_profile,
            'profile_type', p.profile_type::text,
            'permissions', COALESCE(perms.perms, ARRAY[]::text[])
          )
        ) FILTER (WHERE p.id IS NOT NULL),
        '[]'::jsonb
      ) AS profiles
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.user_id
    LEFT JOIN profiles p       ON p.id = up.profile_id
    LEFT JOIN groups   g       ON g.id = p.group_id
    LEFT JOIN LATERAL (
      SELECT ARRAY_AGG(perm.permission::text) AS perms
      FROM permissions perm
      WHERE perm.profile_id = p.id
    ) perms ON TRUE
    WHERE (p_group_id IS NULL OR p.group_id = p_group_id)
    GROUP BY ud.user_id
  ),

  -- Grupos detalhados (id, name, is_protected)
  user_groups_detail AS (
    SELECT
      ud.user_id,
      COUNT(DISTINCT g.id)                                           AS group_count,
      COALESCE(
        JSONB_AGG(
          DISTINCT JSONB_BUILD_OBJECT(
            'id', g.id,
            'name', g.name,
            'is_protected', g.is_protected
          )
        ) FILTER (WHERE g.id IS NOT NULL),
        '[]'::jsonb
      ) AS groups
    FROM user_data ud
    LEFT JOIN user_roles ur ON ur.user_id = ud.user_id
    LEFT JOIN groups g      ON g.id = ur.group_id
    WHERE (p_group_id IS NULL OR g.id = p_group_id)
    GROUP BY ud.user_id
  ),

  -- Monta todos os campos que o frontend espera
  final_result AS (
    SELECT
      ud.user_id,
      ud.user_email,
      ud.user_name,
      ud.user_type,

      -- Cache
      COALESCE(crd.cached_roles, ARRAY[]::text[])        AS cached_roles,
      COALESCE(crd.cached_is_system_admin, false)        AS cached_is_system_admin,
      COALESCE(crd.cached_is_clai_admin, false)          AS cached_is_clai_admin,
      COALESCE(crd.cached_is_group_admin, false)         AS cached_is_group_admin,
      crd.cache_updated_at,

      -- Real (calculado)
      COALESCE(ad.actual_roles, ARRAY[]::text[])         AS actual_roles,
      COALESCE(ad.actual_is_system_admin, false)         AS actual_is_system_admin,
      COALESCE(ad.actual_is_clai_admin, false)           AS actual_is_clai_admin,
      COALESCE(ad.actual_is_group_admin, false)          AS actual_is_group_admin,

      -- Perfis e grupos
      COALESCE(upd.profile_count, 0)                     AS profile_count,
      COALESCE(ugd.group_count, 0)                       AS group_count,
      COALESCE(upd.profiles, '[]'::jsonb)                AS profiles,
      COALESCE(ugd.groups, '[]'::jsonb)                  AS groups,

      -- Flags de inconsistência
      (
        NOT COALESCE(crd.has_cache_entry, false) OR
        COALESCE(crd.cached_roles, ARRAY[]::text[]) <> COALESCE(ad.actual_roles, ARRAY[]::text[]) OR
        COALESCE(crd.cached_is_system_admin, false) <> COALESCE(ad.actual_is_system_admin, false) OR
        COALESCE(crd.cached_is_clai_admin, false) <> COALESCE(ad.actual_is_clai_admin, false) OR
        COALESCE(crd.cached_is_group_admin, false) <> COALESCE(ad.actual_is_group_admin, false)
      ) AS has_cache_inconsistency,

      (
        COALESCE(crd.cached_roles, ARRAY[]::text[]) <> COALESCE(ad.actual_roles, ARRAY[]::text[])
      ) AS cache_role_mismatch,

      (
        COALESCE(crd.cached_is_system_admin, false) <> COALESCE(ad.actual_is_system_admin, false) OR
        COALESCE(crd.cached_is_clai_admin, false) <> COALESCE(ad.actual_is_clai_admin, false) OR
        COALESCE(crd.cached_is_group_admin, false) <> COALESCE(ad.actual_is_group_admin, false)
      ) AS cache_admin_mismatch,

      (NOT COALESCE(crd.has_cache_entry, false))         AS missing_cache_entry,

      (COALESCE(upd.profile_count, 0) = 0 AND COALESCE(ugd.group_count, 0) = 0) AS orphan_profiles
    FROM user_data ud
    LEFT JOIN cached_roles_data   crd ON ud.user_id = crd.user_id
    LEFT JOIN actual_data         ad  ON ud.user_id = ad.user_id
    LEFT JOIN user_profiles_detail upd ON ud.user_id = upd.user_id
    LEFT JOIN user_groups_detail ugd  ON ud.user_id = ugd.user_id
  )
  SELECT JSONB_AGG(
    JSONB_BUILD_OBJECT(
      'user_id', user_id,
      'user_email', user_email,
      'user_name', user_name,
      'user_type', user_type,
      'cached_roles', cached_roles,
      'cached_is_system_admin', cached_is_system_admin,
      'cached_is_clai_admin', cached_is_clai_admin,
      'cached_is_group_admin', cached_is_group_admin,
      'cache_updated_at', cache_updated_at,
      'actual_roles', actual_roles,
      'actual_is_system_admin', actual_is_system_admin,
      'actual_is_clai_admin', actual_is_clai_admin,
      'actual_is_group_admin', actual_is_group_admin,
      'profile_count', profile_count,
      'group_count', group_count,
      'profiles', profiles,
      'groups', groups,
      'has_cache_inconsistency', has_cache_inconsistency,
      'cache_role_mismatch', cache_role_mismatch,
      'cache_admin_mismatch', cache_admin_mismatch,
      'missing_cache_entry', missing_cache_entry,
      'orphan_profiles', orphan_profiles
    )
  ) INTO v_result
  FROM final_result;

  RETURN COALESCE(v_result, '[]'::jsonb);
END;
$$;

COMMENT ON FUNCTION public.get_user_permissions_audit_report IS
  'Retorna relatório completo de auditoria de permissões (JSONB) para uso no painel de auditoria';
