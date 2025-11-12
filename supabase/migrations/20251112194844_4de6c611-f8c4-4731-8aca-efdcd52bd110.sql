-- ========================================
-- FIX: Infinite Recursion in user_profiles RLS Policies
-- ========================================

-- Step 1: Drop existing policies first (they depend on is_system_admin)
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_modify_policy" ON user_profiles;

-- Step 2: Now we can drop and recreate is_system_admin safely
DROP FUNCTION IF EXISTS is_system_admin(text);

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

-- Step 3: Create simplified SELECT policy (no recursion)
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

-- Step 4: Create simplified MODIFY policy (no recursion)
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

GRANT EXECUTE ON FUNCTION is_system_admin(text) TO authenticated;