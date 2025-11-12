-- Fix users_select_own policy to allow querying by email from JWT
-- This fixes the login issue where users couldn't be found after Supabase auth

DROP POLICY IF EXISTS "users_select_own" ON users;

CREATE POLICY "users_select_own"
ON users FOR SELECT
USING (
  email = (auth.jwt() ->> 'email')::text 
  OR is_system_admin((auth.jwt() ->> 'email')::text)
);