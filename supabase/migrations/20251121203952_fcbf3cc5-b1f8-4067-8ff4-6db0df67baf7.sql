-- Ajusta get_user_permissions_audit_report para não usar uc.permissions (coluna inexistente)
-- e calcula cached_permissions a partir das permissões reais dos perfis

CREATE OR REPLACE FUNCTION public.get_user_permissions_audit_report(
  filter_user_id uuid DEFAULT NULL,
  filter_group_id uuid DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  user_email text,
  user_name text,
  user_type text,
  groups_data jsonb,
  profiles_data jsonb,
  cached_permissions jsonb,
  actual_permissions jsonb,
  cached_roles jsonb,
  actual_roles jsonb,
  stats jsonb,
  flags jsonb
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id AS user_id,
    u.email AS user_email,
    u.name AS user_name,
    u.type AS user_type,
    
    -- Groups data
    COALESCE(jsonb_agg(DISTINCT jsonb_build_object(
      'id', g.id,
      'name', g.name
    )) FILTER (WHERE g.id IS NOT NULL), '[]'::jsonb) AS groups_data,
    
    -- Profiles data
    COALESCE(jsonb_agg(DISTINCT jsonb_build_object(
      'id', p.id,
      'name', p.name,
      'profile_type', p.profile_type,
      'group_id', p.group_id,
      'permissions', COALESCE((
        SELECT array_agg(DISTINCT perm.permission)
        FROM permissions perm
        WHERE perm.profile_id = p.id
      ), ARRAY[]::permission_type[])
    )) FILTER (WHERE p.id IS NOT NULL), '[]'::jsonb) AS profiles_data,
    
    -- Cached permissions (usa mesmas permissões calculadas, já que o cache não armazena permissions)
    COALESCE((
      SELECT jsonb_agg(DISTINCT perm.permission)
      FROM user_profiles up2
      JOIN permissions perm ON perm.profile_id = up2.profile_id
      WHERE up2.user_id = u.id
    ), '[]'::jsonb) AS cached_permissions,
    
    -- Actual permissions (calculadas de profiles)
    COALESCE((
      SELECT jsonb_agg(DISTINCT perm.permission)
      FROM user_profiles up
      JOIN permissions perm ON perm.profile_id = up.profile_id
      WHERE up.user_id = u.id
    ), '[]'::jsonb) AS actual_permissions,
    
    -- Cached roles
    COALESCE(to_jsonb(uc.roles), '[]'::jsonb) AS cached_roles,
    
    -- Actual roles (de user_roles)
    COALESCE((
      SELECT jsonb_agg(DISTINCT ur.role)
      FROM user_roles ur
      WHERE ur.user_id = u.id
    ), '[]'::jsonb) AS actual_roles,
    
    -- Stats
    jsonb_build_object(
      'groups_count', COUNT(DISTINCT g.id),
      'profiles_count', COUNT(DISTINCT p.id),
      'cached_permissions_count', COALESCE((
        SELECT COUNT(DISTINCT perm.permission)
        FROM user_profiles up3
        JOIN permissions perm ON perm.profile_id = up3.profile_id
        WHERE up3.user_id = u.id
      ), 0),
      'actual_permissions_count', COALESCE((
        SELECT COUNT(DISTINCT perm.permission)
        FROM user_profiles up4
        JOIN permissions perm ON perm.profile_id = up4.profile_id
        WHERE up4.user_id = u.id
      ), 0),
      'cached_roles_count', COALESCE(array_length(uc.roles, 1), 0),
      'actual_roles_count', COALESCE((
        SELECT COUNT(DISTINCT ur.role)
        FROM user_roles ur
        WHERE ur.user_id = u.id
      ), 0)
    ) AS stats,
    
    -- Flags
    jsonb_build_object(
      'missing_cache_entry', (uc.user_id IS NULL),
      'cache_role_mismatch', (
        uc.user_id IS NOT NULL 
        AND COALESCE(uc.roles, ARRAY[]::app_role[]) != COALESCE((
          SELECT array_agg(DISTINCT ur.role ORDER BY ur.role)
          FROM user_roles ur
          WHERE ur.user_id = u.id
        ), ARRAY[]::app_role[])
      ),
      'cache_admin_mismatch', (
        uc.user_id IS NOT NULL
        AND (
          uc.is_system_admin != COALESCE((SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id = u.id AND role = 'system_admin')), false)
          OR uc.is_clai_admin != COALESCE((SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id = u.id AND role = 'clai_admin')), false)
        )
      ),
      'orphan_profiles', COALESCE((
        SELECT EXISTS(
          SELECT 1 
          FROM user_profiles up5
          LEFT JOIN profiles pr ON pr.id = up5.profile_id
          WHERE up5.user_id = u.id AND pr.id IS NULL
        )
      ), false),
      'has_cache_inconsistency', (
        (uc.user_id IS NULL)
        OR (
          uc.user_id IS NOT NULL 
          AND COALESCE(uc.roles, ARRAY[]::app_role[]) != COALESCE((
            SELECT array_agg(DISTINCT ur.role ORDER BY ur.role)
            FROM user_roles ur
            WHERE ur.user_id = u.id
          ), ARRAY[]::app_role[])
        )
        OR (
          uc.user_id IS NOT NULL
          AND (
            uc.is_system_admin != COALESCE((SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id = u.id AND role = 'system_admin')), false)
            OR uc.is_clai_admin != COALESCE((SELECT EXISTS(SELECT 1 FROM user_roles WHERE user_id = u.id AND role = 'clai_admin')), false)
          )
        )
        OR COALESCE((
          SELECT EXISTS(
            SELECT 1 
            FROM user_profiles up6
            LEFT JOIN profiles pr2 ON pr2.id = up6.profile_id
            WHERE up6.user_id = u.id AND pr2.id IS NULL
          )
        ), false)
      )
    ) AS flags
    
  FROM users u
  LEFT JOIN user_roles_cache uc ON uc.user_id = u.id
  LEFT JOIN user_profiles up ON up.user_id = u.id
  LEFT JOIN profiles p ON p.id = up.profile_id
  LEFT JOIN groups g ON g.id = p.group_id
  WHERE 
    (filter_user_id IS NULL OR u.id = filter_user_id)
    AND (filter_group_id IS NULL OR g.id = filter_group_id)
  GROUP BY u.id, u.email, u.name, u.type, uc.user_id, uc.roles, uc.is_system_admin, uc.is_clai_admin, uc.is_group_admin
  ORDER BY u.email;
END;
$$;