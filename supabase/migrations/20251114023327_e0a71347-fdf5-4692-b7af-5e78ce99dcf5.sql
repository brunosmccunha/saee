-- ========================================
-- CORREÇÃO: Adicionar política RLS para admins de grupo visualizarem usuários do grupo
-- ========================================

-- Permitir que administradores de grupo vejam usuários do mesmo grupo
CREATE POLICY "group_admins_view_group_users"
ON users
FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      -- Permitir ver usuários que têm perfil no mesmo grupo
      AND EXISTS (
        SELECT 1
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = users.id
          AND p2.group_id = g.id
      )
  )
);