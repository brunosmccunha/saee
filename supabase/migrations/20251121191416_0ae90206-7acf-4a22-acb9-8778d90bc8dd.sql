-- ========================================
-- CORREÇÃO DA FUNÇÃO DE AUDITORIA DE PERMISSÕES
-- Retorna dados completos incluindo grupos, perfis e roles detalhados
-- ========================================

-- Drop função existente
DROP FUNCTION IF EXISTS get_user_permissions_audit_report(uuid, uuid);
DROP FUNCTION IF EXISTS get_user_permissions_audit_report(uuid, text);

-- Criar função com estrutura completa
CREATE OR REPLACE FUNCTION get_user_permissions_audit_report(
  filter_user_id uuid DEFAULT NULL,
  filter_group_id uuid DEFAULT NULL
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  -- Verificação de permissão: apenas administradores gerais podem executar
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem acessar este relatório';
  END IF;

  WITH user_data AS (
    SELECT 
      u.id as user_id,
      u.email as user_email,
      u.name as user_name,
      u.type as user_type
    FROM users u
    WHERE 
      (filter_user_id IS NULL OR u.id = filter_user_id)
  ),
  
  -- Dados do cache
  cached_data AS (
    SELECT 
      upc.user_id,
      COALESCE(upc.permissions, ARRAY[]::text[]) as cached_permissions,
      COALESCE(upc.roles, ARRAY[]::text[]) as cached_roles,
      COALESCE(upc.is_system_admin, false) as cached_is_system_admin,
      COALESCE(upc.is_clai_admin, false) as cached_is_clai_admin,
      COALESCE(upc.is_group_admin, false) as cached_is_group_admin,
      upc.updated_at as cache_updated_at
    FROM user_permissions_cache upc
  ),
  
  -- Dados reais calculados
  actual_data AS (
    SELECT 
      ud.user_id,
      COALESCE(array_agg(DISTINCT perm.permission::text) FILTER (WHERE perm.permission IS NOT NULL), ARRAY[]::text[]) as actual_permissions,
      COALESCE(array_agg(DISTINCT ur.role::text) FILTER (WHERE ur.role IS NOT NULL), ARRAY[]::text[]) as actual_roles,
      COALESCE(bool_or(ur.role = 'system_admin'), false) as actual_is_system_admin,
      COALESCE(bool_or(p.name = 'CLAI'), false) as actual_is_clai_admin,
      COALESCE(bool_or(p.name = 'Administradores'), false) as actual_is_group_admin
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.user_id
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN permissions perm ON perm.profile_id = p.id
    LEFT JOIN user_roles ur ON ur.user_id = ud.user_id
    WHERE (filter_group_id IS NULL OR p.group_id = filter_group_id)
    GROUP BY ud.user_id
  ),
  
  -- Perfis detalhados
  user_profiles_detail AS (
    SELECT 
      ud.user_id,
      jsonb_agg(
        jsonb_build_object(
          'id', p.id,
          'name', p.name,
          'group_id', p.group_id,
          'group_name', g.name,
          'is_system_profile', p.is_system_profile,
          'profile_type', p.profile_type,
          'permissions', COALESCE(
            (SELECT array_agg(perm.permission::text) FROM permissions perm WHERE perm.profile_id = p.id),
            ARRAY[]::text[]
          )
        )
      ) FILTER (WHERE p.id IS NOT NULL) as profiles,
      COUNT(DISTINCT p.id)::integer as profile_count
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.user_id
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    WHERE (filter_group_id IS NULL OR p.group_id = filter_group_id)
    GROUP BY ud.user_id
  ),
  
  -- Grupos detalhados
  user_groups_detail AS (
    SELECT 
      ud.user_id,
      jsonb_agg(DISTINCT
        jsonb_build_object(
          'id', g.id,
          'name', g.name,
          'is_protected', g.is_protected
        )
      ) FILTER (WHERE g.id IS NOT NULL) as groups,
      COUNT(DISTINCT g.id)::integer as group_count
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.user_id
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    WHERE (filter_group_id IS NULL OR g.id = filter_group_id)
    GROUP BY ud.user_id
  ),
  
  -- Montar resultado final
  final_result AS (
    SELECT 
      ud.user_id,
      ud.user_email,
      ud.user_name,
      ud.user_type,
      
      -- Cache data
      COALESCE(cd.cached_roles, ARRAY[]::text[]) as cached_roles,
      COALESCE(cd.cached_is_system_admin, false) as cached_is_system_admin,
      COALESCE(cd.cached_is_clai_admin, false) as cached_is_clai_admin,
      COALESCE(cd.cached_is_group_admin, false) as cached_is_group_admin,
      cd.cache_updated_at,
      
      -- Actual data
      COALESCE(ad.actual_roles, ARRAY[]::text[]) as actual_roles,
      COALESCE(ad.actual_is_system_admin, false) as actual_is_system_admin,
      COALESCE(ad.actual_is_clai_admin, false) as actual_is_clai_admin,
      COALESCE(ad.actual_is_group_admin, false) as actual_is_group_admin,
      
      -- Counts and details
      COALESCE(upd.profile_count, 0) as profile_count,
      COALESCE(ugd.group_count, 0) as group_count,
      COALESCE(upd.profiles, '[]'::jsonb) as profiles,
      COALESCE(ugd.groups, '[]'::jsonb) as groups,
      
      -- Inconsistency flags
      (
        (cd.user_id IS NULL) OR
        (cd.cached_roles != ad.actual_roles) OR
        (cd.cached_is_system_admin != ad.actual_is_system_admin) OR
        (cd.cached_is_clai_admin != ad.actual_is_clai_admin) OR
        (cd.cached_is_group_admin != ad.actual_is_group_admin)
      ) as has_cache_inconsistency,
      (cd.cached_roles != ad.actual_roles) as cache_role_mismatch,
      (
        (cd.cached_is_system_admin != ad.actual_is_system_admin) OR
        (cd.cached_is_clai_admin != ad.actual_is_clai_admin) OR
        (cd.cached_is_group_admin != ad.actual_is_group_admin)
      ) as cache_admin_mismatch,
      (cd.user_id IS NULL) as missing_cache_entry,
      false as orphan_profiles -- Placeholder, pode ser implementado depois
      
    FROM user_data ud
    LEFT JOIN cached_data cd ON cd.user_id = ud.user_id
    LEFT JOIN actual_data ad ON ad.user_id = ud.user_id
    LEFT JOIN user_profiles_detail upd ON upd.user_id = ud.user_id
    LEFT JOIN user_groups_detail ugd ON ugd.user_id = ud.user_id
  )
  
  SELECT jsonb_agg(
    jsonb_build_object(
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
  ) INTO result
  FROM final_result;
  
  RETURN COALESCE(result, '[]'::jsonb);
END;
$$;

-- Comentário para documentação
COMMENT ON FUNCTION get_user_permissions_audit_report IS 'Retorna relatório completo de auditoria incluindo grupos, perfis e roles detalhados em formato JSONB';