-- Remover política que causa recursão infinita
DROP POLICY IF EXISTS "group_admins_manage_paees" ON paees;

-- Remover função recursiva que não será mais usada
DROP FUNCTION IF EXISTS user_can_view_paee(uuid, text);

-- Criar políticas específicas para INSERT, UPDATE e DELETE sem recursão

-- INSERT: Admins do grupo e CLAI podem criar PAEEs
CREATE POLICY "paees_insert_policy" ON paees
FOR INSERT
TO authenticated
WITH CHECK (
  user_is_group_admin(group_id, auth.uid())
);

-- UPDATE: Admins do grupo, CLAI e coordenadores podem atualizar PAEEs
CREATE POLICY "paees_update_policy" ON paees
FOR UPDATE
TO authenticated
USING (
  user_is_group_admin(group_id, auth.uid())
  OR
  EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id
    AND p.coordinator_id = auth.uid()
  )
)
WITH CHECK (
  user_is_group_admin(group_id, auth.uid())
  OR
  EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id
    AND p.coordinator_id = auth.uid()
  )
);

-- DELETE: Apenas admins do grupo e CLAI podem deletar PAEEs
CREATE POLICY "paees_delete_policy" ON paees
FOR DELETE
TO authenticated
USING (
  user_is_group_admin(group_id, auth.uid())
);