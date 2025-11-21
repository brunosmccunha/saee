-- Drop existing function
DROP FUNCTION IF EXISTS public.get_user_permissions_audit_report(uuid, uuid);

-- Recreate with corrected signature and types
CREATE OR REPLACE FUNCTION public.get_user_permissions_audit_report(
  filter_user_id uuid DEFAULT NULL,
  filter_group_id uuid DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  user_email text,
  user_name text,
  cached_roles text[],
  cached_is_system_admin boolean,
  cached_permissions permission_type[],
  cached_permission_count integer,
  actual_roles text[],
  actual_is_system_admin boolean,
  actual_permissions permission_type[],
  actual_permission_count integer,
  has_cache_inconsistency boolean,
  missing_cache_entry boolean,
  profiles jsonb,
  groups jsonb,
  last_cache_update timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Security check: only Administração Geral admins can access
  IF NOT is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores gerais podem acessar o relatório de auditoria';
  END IF;

  RETURN QUERY
  WITH actual_user_roles AS (
    SELECT 
      ur.user_id,
      ARRAY_AGG(DISTINCT ur.role::text) AS roles,
      bool_or(ur.role = 'system_admin') AS is_system_admin
    FROM user_roles ur
    WHERE (filter_user_id IS NULL OR ur.user_id = filter_user_id)
    GROUP BY ur.user_id
  ),
  user_profile_details AS (
    SELECT 
      up.user_id,
      jsonb_agg(
        DISTINCT jsonb_build_object(
          'id', p.id,
          'name', p.name,
          'profile_type', p.profile_type,
          'group_id', p.group_id,
          'group_name', g.name
        )
      ) AS profiles,
      jsonb_agg(
        DISTINCT jsonb_build_object(
          'id', g.id,
          'name', g.name
        )
      ) AS groups
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE (filter_user_id IS NULL OR up.user_id = filter_user_id)
      AND (filter_group_id IS NULL OR p.group_id = filter_group_id)
    GROUP BY up.user_id
  ),
  actual_admin_flags AS (
    SELECT 
      upd.user_id,
      bool_or(
        EXISTS (
          SELECT 1 
          FROM user_profiles up2
          JOIN profiles p2 ON p2.id = up2.profile_id
          WHERE up2.user_id = upd.user_id
            AND p2.name = 'Administradores'
            AND p2.group_id = (
              SELECT id FROM groups WHERE name = 'Administração Geral'
            )
        )
      ) AS is_admin_geral,
      ARRAY_AGG(
        DISTINCT perm.permission
      ) FILTER (WHERE perm.permission IS NOT NULL) AS permissions
    FROM user_profile_details upd
    CROSS JOIN LATERAL (
      SELECT up3.user_id
      FROM user_profiles up3
      WHERE up3.user_id = upd.user_id
    ) user_check
    LEFT JOIN user_profiles up4 ON up4.user_id = user_check.user_id
    LEFT JOIN permissions perm ON perm.profile_id = up4.profile_id
    GROUP BY upd.user_id
  )
  SELECT 
    u.id AS user_id,
    u.email AS user_email,
    u.name AS user_name,
    COALESCE(uc.cached_roles, ARRAY[]::text[]) AS cached_roles,
    COALESCE(uc.is_system_admin, false) AS cached_is_system_admin,
    COALESCE(uc.permissions, ARRAY[]::permission_type[]) AS cached_permissions,
    COALESCE(array_length(uc.permissions, 1), 0) AS cached_permission_count,
    COALESCE(aur.roles, ARRAY[]::text[]) AS actual_roles,
    COALESCE(
      CASE 
        WHEN aaf.is_admin_geral THEN true
        ELSE aur.is_system_admin
      END,
      false
    ) AS actual_is_system_admin,
    COALESCE(aaf.permissions, ARRAY[]::permission_type[]) AS actual_permissions,
    COALESCE(array_length(aaf.permissions, 1), 0) AS actual_permission_count,
    CASE
      WHEN uc.user_id IS NULL THEN false
      WHEN COALESCE(uc.cached_roles, ARRAY[]::text[]) <> COALESCE(aur.roles, ARRAY[]::text[]) THEN true
      WHEN COALESCE(uc.is_system_admin, false) <> COALESCE(
        CASE 
          WHEN aaf.is_admin_geral THEN true
          ELSE aur.is_system_admin
        END,
        false
      ) THEN true
      WHEN COALESCE(uc.permissions, ARRAY[]::permission_type[]) <> COALESCE(aaf.permissions, ARRAY[]::permission_type[]) THEN true
      ELSE false
    END AS has_cache_inconsistency,
    (uc.user_id IS NULL) AS missing_cache_entry,
    upd.profiles,
    upd.groups,
    uc.updated_at AS last_cache_update
  FROM users u
  LEFT JOIN user_roles_cache uc ON uc.user_id = u.id
  LEFT JOIN actual_user_roles aur ON aur.user_id = u.id
  LEFT JOIN user_profile_details upd ON upd.user_id = u.id
  LEFT JOIN actual_admin_flags aaf ON aaf.user_id = u.id
  WHERE (filter_user_id IS NULL OR u.id = filter_user_id)
    AND (filter_group_id IS NULL OR upd.user_id IS NOT NULL)
  ORDER BY u.email;
END;
$$;