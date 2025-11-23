-- Adicionar política RLS para Admin de Grupo e CLAI verem disciplinas do grupo
CREATE POLICY "group_admins_view_group_disciplines"
ON disciplines
FOR SELECT
TO authenticated
USING (
  -- Admin de Grupo ou CLAI podem ver disciplinas do grupo ao qual pertencem
  EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = disciplines.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);