-- ============================================================================
-- FIX: Infinite recursion in users RLS + is_system_admin(uuid) function
-- ============================================================================

-- 1. Drop the problematic users RLS policy that references user_bonds
DROP POLICY IF EXISTS users_view_by_group_admin ON public.users;

-- 2. Recreate users_view_by_group_admin WITHOUT referencing user_bonds
-- This breaks the circular dependency: users -> user_bonds -> users
CREATE POLICY users_view_by_group_admin
ON public.users
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up_admin
    JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
    WHERE
      up_admin.user_id = auth.uid()
      AND p_admin.name IN ('Administradores', 'CLAI')
      AND EXISTS (
        SELECT 1
        FROM user_profiles up_target
        JOIN profiles p_target ON p_target.id = up_target.profile_id
        WHERE
          up_target.user_id = users.id
          AND p_target.group_id = p_admin.group_id
      )
  )
);

-- 3. Create is_system_admin(uuid) overload using user_roles_cache
-- This fixes all business functions that call is_system_admin(v_user_id)
CREATE OR REPLACE FUNCTION public.is_system_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(is_system_admin, false)
  FROM user_roles_cache
  WHERE user_id = _user_id
$$;

COMMENT ON FUNCTION public.is_system_admin(uuid) IS 'Checks if user is system admin using user_roles_cache. Used by business logic functions.';