-- =====================================================
-- AUDITORIA DE PERMISSÕES - RPCs e Funções
-- =====================================================

-- 1. Função principal de auditoria de permissões
CREATE OR REPLACE FUNCTION public.get_user_permissions_audit_report(
  filter_user_id uuid DEFAULT NULL,
  filter_group_id uuid DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  user_email text,
  user_name text,
  user_type text,
  
  cached_roles text[],
  cached_is_system_admin boolean,
  cached_is_clai_admin boolean,
  cached_is_group_admin boolean,
  cache_updated_at timestamp with time zone,
  
  actual_roles text[],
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
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Verificar se usuário é administrador
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem acessar este relatório';
  END IF;

  RETURN QUERY
  WITH user_data AS (
    SELECT 
      u.id,
      u.email,
      u.name,
      u.type
    FROM public.users u
    WHERE (filter_user_id IS NULL OR u.id = filter_user_id)
  ),
  cache_data AS (
    SELECT
      urc.user_id,
      urc.roles as cached_roles,
      urc.is_system_admin as cached_is_system_admin,
      urc.is_clai_admin as cached_is_clai_admin,
      urc.is_group_admin as cached_is_group_admin,
      urc.updated_at as cache_updated_at
    FROM user_roles_cache urc
  ),
  actual_data AS (
    SELECT
      ud.id as user_id,
      COALESCE(array_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL), '{}') as actual_roles,
      bool_or(ur.role = 'system_admin') as actual_is_system_admin,
      bool_or(p.name = 'CLAI' AND g.name != 'Administração Geral') as actual_is_clai_admin,
      bool_or(g.name = 'Administração Geral') as actual_is_group_admin
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.id
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    LEFT JOIN user_roles ur ON ur.user_id = ud.id
    WHERE (filter_group_id IS NULL OR g.id = filter_group_id)
    GROUP BY ud.id
  ),
  profile_data AS (
    SELECT
      ud.id as user_id,
      COUNT(DISTINCT up.id) as profile_count,
      COUNT(DISTINCT g.id) as group_count,
      COALESCE(
        jsonb_agg(DISTINCT jsonb_build_object(
          'id', p.id,
          'name', p.name,
          'group_id', g.id,
          'group_name', g.name,
          'is_system_profile', p.is_system_profile,
          'profile_type', p.profile_type,
          'permissions', (
            SELECT array_agg(perm.permission)
            FROM permissions perm
            WHERE perm.profile_id = p.id
          )
        )) FILTER (WHERE p.id IS NOT NULL),
        '[]'::jsonb
      ) as profiles,
      COALESCE(
        jsonb_agg(DISTINCT jsonb_build_object(
          'id', g.id,
          'name', g.name,
          'is_protected', g.is_protected
        )) FILTER (WHERE g.id IS NOT NULL),
        '[]'::jsonb
      ) as groups,
      bool_or(g.id IS NULL AND up.id IS NOT NULL) as has_orphan_profiles
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.id
    LEFT JOIN profiles p ON p.id = up.profile_id
    LEFT JOIN groups g ON g.id = p.group_id
    GROUP BY ud.id
  )
  SELECT
    ud.id,
    ud.email,
    ud.name,
    ud.type,
    
    cd.cached_roles,
    COALESCE(cd.cached_is_system_admin, false),
    COALESCE(cd.cached_is_clai_admin, false),
    COALESCE(cd.cached_is_group_admin, false),
    cd.cache_updated_at,
    
    ad.actual_roles,
    COALESCE(ad.actual_is_system_admin, false),
    COALESCE(ad.actual_is_clai_admin, false),
    COALESCE(ad.actual_is_group_admin, false),
    
    COALESCE(pd.profile_count, 0),
    COALESCE(pd.group_count, 0),
    pd.profiles,
    pd.groups,
    
    -- Flags de inconsistência
    CASE 
      WHEN cd.user_id IS NULL THEN true
      WHEN cd.cached_roles != ad.actual_roles THEN true
      WHEN cd.cached_is_system_admin != ad.actual_is_system_admin THEN true
      WHEN cd.cached_is_clai_admin != ad.actual_is_clai_admin THEN true
      WHEN cd.cached_is_group_admin != ad.actual_is_group_admin THEN true
      ELSE false
    END as has_cache_inconsistency,
    
    (cd.cached_roles IS NOT NULL AND cd.cached_roles != ad.actual_roles) as cache_role_mismatch,
    
    (
      cd.cached_is_system_admin != ad.actual_is_system_admin OR
      cd.cached_is_clai_admin != ad.actual_is_clai_admin OR
      cd.cached_is_group_admin != ad.actual_is_group_admin
    ) as cache_admin_mismatch,
    
    (cd.user_id IS NULL) as missing_cache_entry,
    
    COALESCE(pd.has_orphan_profiles, false) as orphan_profiles
    
  FROM user_data ud
  LEFT JOIN cache_data cd ON cd.user_id = ud.id
  LEFT JOIN actual_data ad ON ad.user_id = ud.id
  LEFT JOIN profile_data pd ON pd.user_id = ud.id
  ORDER BY ud.email;
END;
$$;

-- 2. Função para detectar apenas inconsistências
CREATE OR REPLACE FUNCTION public.detect_permission_inconsistencies()
RETURNS TABLE (
  user_id uuid,
  user_email text,
  user_name text,
  inconsistency_type text,
  description text,
  severity text
)
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Verificar se usuário é administrador
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem acessar este relatório';
  END IF;

  RETURN QUERY
  WITH audit AS (
    SELECT * FROM get_user_permissions_audit_report()
  )
  SELECT
    a.user_id,
    a.user_email,
    a.user_name,
    'missing_cache_entry'::text,
    'Usuário não possui entrada no cache de permissões'::text,
    'error'::text
  FROM audit a
  WHERE a.missing_cache_entry = true
  
  UNION ALL
  
  SELECT
    a.user_id,
    a.user_email,
    a.user_name,
    'cache_role_mismatch'::text,
    format('Roles em cache: %s, Roles calculados: %s', 
      array_to_string(a.cached_roles, ', '),
      array_to_string(a.actual_roles, ', ')
    )::text,
    'warning'::text
  FROM audit a
  WHERE a.cache_role_mismatch = true
  
  UNION ALL
  
  SELECT
    a.user_id,
    a.user_email,
    a.user_name,
    'cache_admin_mismatch'::text,
    format('Flags em cache - Admin: %s, CLAI: %s, Grupo: %s | Calculados - Admin: %s, CLAI: %s, Grupo: %s',
      a.cached_is_system_admin, a.cached_is_clai_admin, a.cached_is_group_admin,
      a.actual_is_system_admin, a.actual_is_clai_admin, a.actual_is_group_admin
    )::text,
    'warning'::text
  FROM audit a
  WHERE a.cache_admin_mismatch = true
  
  UNION ALL
  
  SELECT
    a.user_id,
    a.user_email,
    a.user_name,
    'orphan_profiles'::text,
    'Usuário possui perfis sem grupo válido'::text,
    'warning'::text
  FROM audit a
  WHERE a.orphan_profiles = true
  
  UNION ALL
  
  SELECT
    a.user_id,
    a.user_email,
    a.user_name,
    'no_profiles'::text,
    'Usuário não possui nenhum perfil atribuído'::text,
    'info'::text
  FROM audit a
  WHERE a.profile_count = 0;
END;
$$;

-- 3. Função para sincronizar cache de um usuário específico
CREATE OR REPLACE FUNCTION public.sync_user_cache(target_user_id uuid)
RETURNS void
SECURITY DEFINER
LANGUAGE plpgsql
AS $$
BEGIN
  -- Verificar se usuário é administrador
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem sincronizar cache';
  END IF;

  -- Deletar cache existente
  DELETE FROM user_roles_cache WHERE user_id = target_user_id;
  
  -- Inserir novo cache calculado
  INSERT INTO user_roles_cache (user_id, roles, is_system_admin, is_clai_admin, is_group_admin)
  SELECT 
    target_user_id,
    COALESCE(array_agg(DISTINCT ur.role) FILTER (WHERE ur.role IS NOT NULL), '{}'),
    bool_or(ur.role = 'system_admin'),
    bool_or(p.name = 'CLAI' AND g.name != 'Administração Geral'),
    bool_or(g.name = 'Administração Geral')
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id
  LEFT JOIN user_profiles up ON up.user_id = u.id
  LEFT JOIN profiles p ON p.id = up.profile_id
  LEFT JOIN groups g ON g.id = p.group_id
  WHERE u.id = target_user_id
  GROUP BY u.id;
END;
$$;

-- Comentários para documentação
COMMENT ON FUNCTION get_user_permissions_audit_report IS 'Retorna relatório completo de auditoria de permissões por usuário, comparando cache com valores calculados';
COMMENT ON FUNCTION detect_permission_inconsistencies IS 'Detecta e retorna apenas usuários com inconsistências em suas permissões';
COMMENT ON FUNCTION sync_user_cache IS 'Sincroniza o cache de permissões para um usuário específico';