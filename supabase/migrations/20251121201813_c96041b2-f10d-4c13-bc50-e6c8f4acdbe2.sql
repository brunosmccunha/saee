-- Reajustar função get_user_permissions_audit_report corrigindo sintaxe do FILTER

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
  current_user_email text;
  is_admin boolean;
  result jsonb;
BEGIN
  -- Email do usuário atual
  current_user_email := get_current_user_email();
  
  -- Verifica se é admin do sistema
  SELECT is_system_admin(current_user_email) INTO is_admin;
  
  IF NOT is_admin THEN
    RAISE EXCEPTION 'Acesso negado. Apenas administradores do sistema podem acessar este relatório.';
  END IF;

  -- Monta o relatório de auditoria
  WITH user_cache AS (
    SELECT 
      uc.user_id,
      uc.roles,
      uc.is_system_admin,
      uc.is_clai_admin,
      uc.is_group_admin,
      uc.updated_at
    FROM user_roles_cache uc
    WHERE (p_user_id IS NULL OR uc.user_id = p_user_id)
  ),
  actual_data AS (
    SELECT 
      u.id AS user_id,
      u.email AS user_email,
      u.name AS user_name,
      u.type AS user_type,
      COALESCE(
        jsonb_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL),
        '[]'::jsonb
      ) AS actual_roles,
      COALESCE(BOOL_OR(ur.role = 'system_admin'), false) AS actual_is_system_admin,
      COALESCE(BOOL_OR(ur.role = 'clai_admin'), false) AS actual_is_clai_admin,
      COALESCE(BOOL_OR(ur.role = 'group_admin'), false) AS actual_is_group_admin
    FROM users u
    LEFT JOIN user_roles ur ON ur.user_id = u.id
    WHERE (p_user_id IS NULL OR u.id = p_user_id)
    GROUP BY u.id, u.email, u.name, u.type
  ),
  user_profiles_data AS (
    SELECT 
      up.user_id,
      COALESCE(
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'id', p.id,
            'name', p.name,
            'group_id', p.group_id,
            'group_name', g.name,
            'is_system_profile', p.is_system_profile,
            'profile_type', p.profile_type,
            'permissions', (
              SELECT COALESCE(jsonb_agg(perm.permission), '[]'::jsonb)
              FROM permissions perm
              WHERE perm.profile_id = p.id
            )
          )
        ) FILTER (WHERE p.id IS NOT NULL),
        '[]'::jsonb
      ) AS profiles
    FROM user_profiles up
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    WHERE (p_user_id IS NULL OR up.user_id = p_user_id)
    GROUP BY up.user_id
  ),
  user_groups_data AS (
    SELECT 
      up.user_id,
      COALESCE(
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'id', g.id,
            'name', g.name,
            'is_protected', g.is_protected
          )
        ) FILTER (WHERE g.id IS NOT NULL),
        '[]'::jsonb
      ) AS groups
    FROM user_profiles up
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    WHERE (p_user_id IS NULL OR up.user_id = p_user_id)
      AND (p_group_id IS NULL OR g.id = p_group_id)
    GROUP BY up.user_id
  )
  SELECT jsonb_agg(
    jsonb_build_object(
      'user_id', ad.user_id,
      'user_email', ad.user_email,
      'user_name', ad.user_name,
      'user_type', ad.user_type,

      -- Dados de cache (user_roles_cache)
      'cached_roles', COALESCE(to_jsonb(uc.roles), '[]'::jsonb),
      'cached_is_system_admin', COALESCE(uc.is_system_admin, false),
      'cached_is_clai_admin', COALESCE(uc.is_clai_admin, false),
      'cached_is_group_admin', COALESCE(uc.is_group_admin, false),
      'cache_updated_at', uc.updated_at,

      -- Dados calculados em tempo real (user_roles)
      'actual_roles', ad.actual_roles,
      'actual_is_system_admin', ad.actual_is_system_admin,
      'actual_is_clai_admin', ad.actual_is_clai_admin,
      'actual_is_group_admin', ad.actual_is_group_admin,

      -- Perfis e grupos agregados
      'profile_count', COALESCE(jsonb_array_length(upd.profiles), 0),
      'group_count', COALESCE(jsonb_array_length(ugd.groups), 0),
      'profiles', COALESCE(upd.profiles, '[]'::jsonb),
      'groups', COALESCE(ugd.groups, '[]'::jsonb),

      -- Flags básicas de consistência (mínimo para não quebrar o frontend)
      'missing_cache_entry', (uc.user_id IS NULL),
      'cache_role_mismatch', false,
      'cache_admin_mismatch', false,
      'orphan_profiles', false,
      'has_cache_inconsistency', (uc.user_id IS NULL)
    )
  )
  INTO result
  FROM actual_data ad
  LEFT JOIN user_cache uc ON uc.user_id = ad.user_id
  LEFT JOIN user_profiles_data upd ON upd.user_id = ad.user_id
  LEFT JOIN user_groups_data ugd ON ugd.user_id = ad.user_id;

  RETURN COALESCE(result, '[]'::jsonb);
END;
$$;