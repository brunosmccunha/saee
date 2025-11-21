-- Drop existing function
DROP FUNCTION IF EXISTS get_user_permissions_audit_report(uuid, uuid);

-- Recreate with improved permission check
CREATE OR REPLACE FUNCTION get_user_permissions_audit_report(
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
  -- Get current user email
  v_current_user_email := auth.jwt() ->> 'email';
  
  -- Check if user has permission to view audit (system admin OR administracao geral admin)
  v_is_admin := (
    is_system_admin(v_current_user_email) = true OR
    is_administracao_geral_admin(v_current_user_email) = true
  );
  
  IF NOT v_is_admin THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem visualizar a auditoria de permissões';
  END IF;

  -- Build complete audit report
  WITH user_data AS (
    SELECT 
      u.id,
      u.email,
      u.full_name,
      u.user_type
    FROM users u
    WHERE (p_user_id IS NULL OR u.id = p_user_id)
      AND u.deleted_at IS NULL
  ),
  cached_roles_data AS (
    SELECT
      urc.user_id,
      COALESCE(urc.roles, '[]'::jsonb) as cached_roles,
      upc.is_system_admin as cached_is_system_admin,
      upc.is_administracao_geral_admin as cached_is_clai_admin,
      upc.is_group_admin as cached_is_group_admin,
      upc.last_updated as cache_updated_at
    FROM user_data ud
    LEFT JOIN user_roles_cache urc ON ud.id = urc.user_id
    LEFT JOIN user_permissions_cache upc ON ud.id = upc.user_id
  ),
  actual_data AS (
    SELECT
      ud.id as user_id,
      COALESCE(
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'role', ur.role,
            'group_id', ur.group_id,
            'group_name', g.name
          )
        ) FILTER (WHERE ur.role IS NOT NULL),
        '[]'::jsonb
      ) as actual_roles,
      bool_or(ur.role = 'system_admin') as actual_is_system_admin,
      bool_or(ur.role = 'administracao_geral_admin') as actual_is_clai_admin,
      bool_or(ur.role = 'group_admin') as actual_is_group_admin
    FROM user_data ud
    LEFT JOIN user_roles ur ON ud.id = ur.user_id
    LEFT JOIN groups g ON ur.group_id = g.id
    WHERE (p_group_id IS NULL OR ur.group_id = p_group_id)
    GROUP BY ud.id
  ),
  user_profiles_detail AS (
    SELECT
      up.user_id,
      COUNT(DISTINCT up.profile_id) as profile_count,
      COALESCE(
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'id', p.id,
            'name', p.name,
            'group', jsonb_build_object(
              'id', g.id,
              'name', g.name,
              'is_protected', g.is_protected
            ),
            'permissions', p.permissions
          )
        ) FILTER (WHERE p.id IS NOT NULL),
        '[]'::jsonb
      ) as profiles
    FROM user_data ud
    LEFT JOIN user_profiles up ON ud.id = up.user_id
    LEFT JOIN profiles p ON up.profile_id = p.id
    LEFT JOIN groups g ON p.group_id = g.id
    GROUP BY up.user_id
  ),
  user_groups_detail AS (
    SELECT
      ur.user_id,
      COUNT(DISTINCT ur.group_id) as group_count,
      COALESCE(
        jsonb_agg(
          DISTINCT jsonb_build_object(
            'id', g.id,
            'name', g.name,
            'is_protected', g.is_protected,
            'role', ur.role
          )
        ) FILTER (WHERE g.id IS NOT NULL),
        '[]'::jsonb
      ) as groups
    FROM user_data ud
    LEFT JOIN user_roles ur ON ud.id = ur.user_id
    LEFT JOIN groups g ON ur.group_id = g.id
    WHERE (p_group_id IS NULL OR ur.group_id = p_group_id)
    GROUP BY ur.user_id
  ),
  final_result AS (
    SELECT
      ud.id as user_id,
      ud.email as user_email,
      ud.full_name as user_name,
      ud.user_type,
      
      -- Cached data
      crd.cached_roles,
      COALESCE(crd.cached_is_system_admin, false) as cached_is_system_admin,
      COALESCE(crd.cached_is_clai_admin, false) as cached_is_clai_admin,
      COALESCE(crd.cached_is_group_admin, false) as cached_is_group_admin,
      crd.cache_updated_at,
      
      -- Actual data
      COALESCE(ad.actual_roles, '[]'::jsonb) as actual_roles,
      COALESCE(ad.actual_is_system_admin, false) as actual_is_system_admin,
      COALESCE(ad.actual_is_clai_admin, false) as actual_is_clai_admin,
      COALESCE(ad.actual_is_group_admin, false) as actual_is_group_admin,
      
      -- Counts and details
      COALESCE(upd.profile_count, 0) as profile_count,
      COALESCE(ugd.group_count, 0) as group_count,
      COALESCE(upd.profiles, '[]'::jsonb) as profiles,
      COALESCE(ugd.groups, '[]'::jsonb) as groups,
      
      -- Inconsistency detection
      (
        crd.cached_roles IS NULL OR
        crd.cached_roles::text != COALESCE(ad.actual_roles, '[]'::jsonb)::text OR
        COALESCE(crd.cached_is_system_admin, false) != COALESCE(ad.actual_is_system_admin, false) OR
        COALESCE(crd.cached_is_clai_admin, false) != COALESCE(ad.actual_is_clai_admin, false) OR
        COALESCE(crd.cached_is_group_admin, false) != COALESCE(ad.actual_is_group_admin, false)
      ) as has_cache_inconsistency,
      
      (crd.cached_roles::text != COALESCE(ad.actual_roles, '[]'::jsonb)::text) as cache_role_mismatch,
      
      (
        COALESCE(crd.cached_is_system_admin, false) != COALESCE(ad.actual_is_system_admin, false) OR
        COALESCE(crd.cached_is_clai_admin, false) != COALESCE(ad.actual_is_clai_admin, false) OR
        COALESCE(crd.cached_is_group_admin, false) != COALESCE(ad.actual_is_group_admin, false)
      ) as cache_admin_mismatch,
      
      (crd.cached_roles IS NULL) as missing_cache_entry,
      
      (COALESCE(upd.profile_count, 0) = 0 AND COALESCE(ugd.group_count, 0) = 0) as orphan_profiles
      
    FROM user_data ud
    LEFT JOIN cached_roles_data crd ON ud.id = crd.user_id
    LEFT JOIN actual_data ad ON ud.id = ad.user_id
    LEFT JOIN user_profiles_detail upd ON ud.id = upd.user_id
    LEFT JOIN user_groups_detail ugd ON ud.id = ugd.user_id
  )
  SELECT jsonb_agg(row_to_json(fr)::jsonb) INTO v_result
  FROM final_result fr;
  
  RETURN COALESCE(v_result, '[]'::jsonb);
END;
$$;