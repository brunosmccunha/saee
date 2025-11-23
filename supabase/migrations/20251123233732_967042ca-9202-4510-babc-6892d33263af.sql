-- Adicionar política RLS para Admin de Grupo e CLAI verem professores/coordenadores do grupo
CREATE POLICY "group_admins_view_group_staff"
ON users
FOR SELECT
TO authenticated
USING (
  -- Admin de Grupo ou CLAI podem ver usuários staff do mesmo grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      AND (
        -- Usuário pertence ao mesmo grupo via perfil
        EXISTS (
          SELECT 1
          FROM user_profiles up_target
          JOIN profiles p_target ON p_target.id = up_target.profile_id
          WHERE up_target.user_id = users.id
            AND p_target.group_id = p.group_id
        )
        -- OU é estudante vinculado a curso do grupo
        OR EXISTS (
          SELECT 1
          FROM user_bonds ub
          JOIN courses c ON c.id = ub.course_id
          WHERE ub.user_id = users.id
            AND c.group_id = p.group_id
            AND ub.active = true
        )
      )
  )
);