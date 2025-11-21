-- DROP da função existente para permitir mudança de assinatura
DROP FUNCTION IF EXISTS public.get_user_permissions_audit_report(uuid, uuid);

-- Corrigir sync_user_cache para funcionar com usuários sem roles
CREATE OR REPLACE FUNCTION public.sync_user_cache(target_user_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar permissão
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem sincronizar cache';
  END IF;

  -- Deletar cache existente
  DELETE FROM user_roles_cache WHERE user_id = target_user_id;

  -- Inserir novo cache (apenas user_id e roles, colunas geradas são automáticas)
  INSERT INTO user_roles_cache (user_id, roles)
  SELECT 
    u.id,
    COALESCE(
      array_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL),
      '{}'::app_role[]
    ) AS roles
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  WHERE u.id = target_user_id
  GROUP BY u.id;
END;
$$;

-- Criar função para sincronizar todos os usuários sem cache
CREATE OR REPLACE FUNCTION public.sync_missing_user_cache()
RETURNS integer
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  affected integer;
BEGIN
  -- Verificar permissão
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem sincronizar cache em lote';
  END IF;

  -- Criar cache para todos os usuários sem entrada em user_roles_cache
  INSERT INTO user_roles_cache (user_id, roles)
  SELECT 
    u.id,
    COALESCE(
      array_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL),
      '{}'::app_role[]
    ) AS roles
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  LEFT JOIN user_roles_cache c ON c.user_id = u.id
  WHERE c.user_id IS NULL  -- apenas usuários sem cache
  GROUP BY u.id
  ON CONFLICT (user_id) DO UPDATE
    SET roles = EXCLUDED.roles,
        updated_at = now();

  GET DIAGNOSTICS affected = ROW_COUNT;
  RETURN affected;
END;
$$;

-- Recriar get_user_permissions_audit_report com lógica refinada de inconsistências
CREATE OR REPLACE FUNCTION public.get_user_permissions_audit_report(
  p_user_id uuid DEFAULT NULL,
  p_group_id uuid DEFAULT NULL
)
RETURNS TABLE(
  user_id uuid,
  user_email text,
  user_name text,
  user_type text,
  cached_roles app_role[],
  cached_is_system_admin boolean,
  cached_is_clai_admin boolean,
  cached_is_group_admin boolean,
  cache_updated_at timestamptz,
  actual_roles app_role[],
  actual_is_system_admin boolean,
  actual_is_clai_admin boolean,
  actual_is_group_admin boolean,
  profile_count bigint,
  group_count bigint,
  profiles jsonb,
  groups jsonb,
  has_cache_inconsistency boolean,
  cache_role_mismatch boolean,
  cache_admin_mismatch boolean,
  missing_cache_entry boolean,
  orphan_profiles boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem visualizar auditoria de permissões';
  END IF;

  RETURN QUERY
  WITH actual_user_roles AS (
    SELECT 
      ur.user_id,
      array_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL) AS roles
    FROM user_roles ur
    WHERE (p_user_id IS NULL OR ur.user_id = p_user_id)
    GROUP BY ur.user_id
  ),
  user_profile_details AS (
    SELECT 
      up.user_id,
      COUNT(DISTINCT up.profile_id) AS profile_count,
      COUNT(DISTINCT p.group_id) AS group_count,
      jsonb_agg(DISTINCT jsonb_build_object(
        'id', p.id,
        'name', p.name,
        'group_id', p.group_id,
        'group_name', g.name,
        'is_system_profile', p.is_system_profile,
        'profile_type', p.profile_type,
        'permissions', COALESCE((
          SELECT array_agg(DISTINCT perm.permission)
          FROM permissions perm
          WHERE perm.profile_id = p.id
        ), ARRAY[]::text[])
      )) FILTER (WHERE p.id IS NOT NULL) AS profiles,
      jsonb_agg(DISTINCT jsonb_build_object(
        'id', g.id,
        'name', g.name,
        'is_protected', g.is_protected
      )) FILTER (WHERE g.id IS NOT NULL) AS groups
    FROM user_profiles up
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    WHERE (p_user_id IS NULL OR up.user_id = p_user_id)
      AND (p_group_id IS NULL OR p.group_id = p_group_id)
    GROUP BY up.user_id
  ),
  actual_admin_flags AS (
    SELECT 
      aur.user_id,
      COALESCE('system_admin' = ANY(aur.roles), FALSE) AS is_system_admin,
      COALESCE('clai_admin' = ANY(aur.roles), FALSE) AS is_clai_admin,
      COALESCE('group_admin' = ANY(aur.roles), FALSE) AS is_group_admin
    FROM actual_user_roles aur
  )
  SELECT 
    u.id AS user_id,
    u.email AS user_email,
    u.name AS user_name,
    u.user_type AS user_type,
    
    COALESCE(uc.roles, '{}'::app_role[]) AS cached_roles,
    COALESCE(uc.is_system_admin, FALSE) AS cached_is_system_admin,
    COALESCE(uc.is_clai_admin, FALSE) AS cached_is_clai_admin,
    COALESCE(uc.is_group_admin, FALSE) AS cached_is_group_admin,
    uc.updated_at AS cache_updated_at,
    
    COALESCE(aur.roles, '{}'::app_role[]) AS actual_roles,
    COALESCE(aaf.is_system_admin, FALSE) AS actual_is_system_admin,
    COALESCE(aaf.is_clai_admin, FALSE) AS actual_is_clai_admin,
    COALESCE(aaf.is_group_admin, FALSE) AS actual_is_group_admin,
    
    COALESCE(upd.profile_count, 0) AS profile_count,
    COALESCE(upd.group_count, 0) AS group_count,
    COALESCE(upd.profiles, '[]'::jsonb) AS profiles,
    COALESCE(upd.groups, '[]'::jsonb) AS groups,
    
    -- Flags de inconsistência
    (uc.user_id IS NULL) AS missing_cache_entry,
    (
      uc.user_id IS NOT NULL AND 
      COALESCE(uc.roles, '{}'::app_role[]) != COALESCE(aur.roles, '{}'::app_role[])
    ) AS cache_role_mismatch,
    (
      uc.user_id IS NOT NULL AND (
        COALESCE(uc.is_system_admin, FALSE) != COALESCE(aaf.is_system_admin, FALSE) OR
        COALESCE(uc.is_clai_admin, FALSE) != COALESCE(aaf.is_clai_admin, FALSE) OR
        COALESCE(uc.is_group_admin, FALSE) != COALESCE(aaf.is_group_admin, FALSE)
      )
    ) AS cache_admin_mismatch,
    (upd.profile_count > 0 AND aur.user_id IS NULL) AS orphan_profiles,
    
    -- Consolidado: tem inconsistência real se qualquer flag acima for true
    (
      uc.user_id IS NULL OR
      (
        uc.user_id IS NOT NULL AND 
        COALESCE(uc.roles, '{}'::app_role[]) != COALESCE(aur.roles, '{}'::app_role[])
      ) OR
      (
        uc.user_id IS NOT NULL AND (
          COALESCE(uc.is_system_admin, FALSE) != COALESCE(aaf.is_system_admin, FALSE) OR
          COALESCE(uc.is_clai_admin, FALSE) != COALESCE(aaf.is_clai_admin, FALSE) OR
          COALESCE(uc.is_group_admin, FALSE) != COALESCE(aaf.is_group_admin, FALSE)
        )
      ) OR
      (upd.profile_count > 0 AND aur.user_id IS NULL)
    ) AS has_cache_inconsistency
    
  FROM users u
  LEFT JOIN user_roles_cache uc ON uc.user_id = u.id
  LEFT JOIN actual_user_roles aur ON aur.user_id = u.id
  LEFT JOIN actual_admin_flags aaf ON aaf.user_id = u.id
  LEFT JOIN user_profile_details upd ON upd.user_id = u.id
  WHERE 
    (p_user_id IS NULL OR u.id = p_user_id)
    AND (p_group_id IS NULL OR upd.group_count > 0)
  ORDER BY u.email;
END;
$$;