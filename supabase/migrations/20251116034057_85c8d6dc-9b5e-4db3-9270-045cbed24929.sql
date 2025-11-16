-- Corrigir política de INSERT para usar TO public (consistente com SELECT, UPDATE, DELETE)
DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

CREATE POLICY paees_insert_with_permission ON paees
FOR INSERT
TO public  -- ✅ Mudança crítica: de authenticated para public
WITH CHECK (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = paees.group_id
      AND p.name IN ('CLAI', 'Administradores')
  )
);