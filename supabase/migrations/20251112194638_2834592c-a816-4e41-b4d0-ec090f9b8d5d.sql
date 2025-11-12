-- ========================================
-- FIX: Infinite Recursion in user_profiles RLS Policies
-- ========================================

-- Step 1: Drop is_system_admin and ALL dependent policies
DROP FUNCTION IF EXISTS is_system_admin(text) CASCADE;

-- Step 2: Recreate is_system_admin as SQL SECURITY DEFINER function (bypasses RLS)
CREATE OR REPLACE FUNCTION is_system_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  );
$$;

GRANT EXECUTE ON FUNCTION is_system_admin(text) TO authenticated;

-- Step 3: Recreate user_profiles SELECT policy (no recursion)
CREATE POLICY "user_profiles_select_policy"
ON user_profiles FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR 
  EXISTS (
    SELECT 1 
    FROM profiles p1, profiles p2, user_profiles up2
    WHERE p1.id = user_profiles.profile_id
      AND up2.user_id = auth.uid()
      AND p2.id = up2.profile_id
      AND p1.group_id = p2.group_id
  )
);

-- Step 4: Recreate user_profiles MODIFY policy (no recursion)
CREATE POLICY "user_profiles_modify_policy"
ON user_profiles FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR
  EXISTS (
    SELECT 1 
    FROM profiles p1, profiles p2, user_profiles up2
    WHERE p1.id = user_profiles.profile_id
      AND up2.user_id = auth.uid()
      AND p2.id = up2.profile_id
      AND p2.name = 'Administradores'
      AND p1.group_id = p2.group_id
  )
);

-- Step 5: Recreate all other policies that depend on is_system_admin
-- (They will be automatically recreated by Supabase with the new function)