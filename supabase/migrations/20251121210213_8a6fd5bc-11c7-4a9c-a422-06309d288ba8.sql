-- Criar função auxiliar para comparar arrays sem considerar ordem
CREATE OR REPLACE FUNCTION array_equals_unordered(arr1 text[], arr2 text[])
RETURNS boolean
LANGUAGE sql
IMMUTABLE
AS $$
  SELECT COALESCE(
    (SELECT array_agg(x ORDER BY x) FROM unnest(arr1) x) = 
    (SELECT array_agg(x ORDER BY x) FROM unnest(arr2) x),
    arr1 IS NULL AND arr2 IS NULL
  );
$$;

-- Drop da versão anterior
DROP FUNCTION IF EXISTS public.get_user_permissions_audit_report(uuid, uuid);

-- Recriar função com lógica correta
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
  cache_updated_at timestamptz,
  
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
SET search_path = public
AS $$
BEGIN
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
      urc.roles::text[] AS cached_roles,
      urc.is_system_admin AS cached_is_system_admin,
      urc.is_clai_admin AS cached_is_clai_admin,
      urc.is_group_admin AS cached_is_group_admin,
      urc.updated_at AS cache_updated_at
    FROM user_roles_cache urc
  ),
  actual_data AS (
    SELECT
      ud.id AS user_id,
      COALESCE(
        array_agg(DISTINCT ur.role::text) 
          FILTER (WHERE ur.role IS NOT NULL),
        '{}'
      ) AS actual_roles,
      bool_or(ur.role = 'system_admin') AS actual_is_system_admin,
      bool_or(ur.role = 'clai_admin') AS actual_is_clai_admin,
      bool_or(ur.role = 'group_admin') AS actual_is_group_admin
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
      ud.id AS user_id,
      COUNT(DISTINCT up.id) AS profile_count,
      COUNT(DISTINCT g.id) AS group_count,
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
      ) AS profiles,
      COALESCE(
        jsonb_agg(DISTINCT jsonb_build_object(
          'id', g.id,
          'name', g.name,
          'is_protected', g.is_protected
        )) FILTER (WHERE g.id IS NOT NULL),
        '[]'::jsonb
      ) AS groups,
      bool_or(g.id IS NULL AND up.id IS NOT NULL) AS has_orphan_profiles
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
    
    CASE 
      WHEN cd.user_id IS NULL THEN true
      WHEN NOT array_equals_unordered(cd.cached_roles, ad.actual_roles) THEN true
      WHEN cd.cached_is_system_admin != ad.actual_is_system_admin THEN true
      WHEN cd.cached_is_clai_admin != ad.actual_is_clai_admin THEN true
      WHEN cd.cached_is_group_admin != ad.actual_is_group_admin THEN true
      ELSE false
    END AS has_cache_inconsistency,
    
    (cd.cached_roles IS NOT NULL AND NOT array_equals_unordered(cd.cached_roles, ad.actual_roles)) AS cache_role_mismatch,
    
    (
      cd.cached_is_system_admin != ad.actual_is_system_admin OR
      cd.cached_is_clai_admin != ad.actual_is_clai_admin OR
      cd.cached_is_group_admin != ad.actual_is_group_admin
    ) AS cache_admin_mismatch,
    
    (cd.user_id IS NULL) AS missing_cache_entry,
    COALESCE(pd.has_orphan_profiles, false) AS orphan_profiles
    
  FROM user_data ud
  LEFT JOIN cache_data cd ON cd.user_id = ud.id
  LEFT JOIN actual_data ad ON ad.user_id = ud.id
  LEFT JOIN profile_data pd ON pd.user_id = ud.id
  ORDER BY ud.email;
END;
$$;