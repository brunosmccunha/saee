-- Corrigir políticas RLS com argumentos invertidos e otimizar performance

-- DROP políticas com argumentos invertidos
DROP POLICY IF EXISTS "paees_insert_policy" ON paees;
DROP POLICY IF EXISTS "paees_update_policy" ON paees;
DROP POLICY IF EXISTS "paees_delete_policy" ON paees;
DROP POLICY IF EXISTS "paees_select_optimized" ON paees;

-- RECRIAR INSERT com argumentos corretos
CREATE POLICY "paees_insert_policy" ON paees
FOR INSERT
TO authenticated
WITH CHECK (
  user_is_group_admin(auth.uid(), group_id)
);

-- RECRIAR UPDATE com argumentos corretos
CREATE POLICY "paees_update_policy" ON paees
FOR UPDATE
TO authenticated
USING (
  user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id
    AND p.coordinator_id = auth.uid()
  )
)
WITH CHECK (
  user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id
    AND p.coordinator_id = auth.uid()
  )
);

-- RECRIAR DELETE com argumentos corretos
CREATE POLICY "paees_delete_policy" ON paees
FOR DELETE
TO authenticated
USING (
  user_is_group_admin(auth.uid(), group_id)
);

-- RECRIAR SELECT otimizada (sem email lookup e permitindo bonds sem course_id)
CREATE POLICY "paees_select_optimized" ON paees
FOR SELECT
TO authenticated
USING (
  -- System admin
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid())::text)
  OR
  -- Admin do grupo (usando auth.uid() diretamente)
  user_is_group_admin(auth.uid(), group_id)
  OR
  -- Coordenador do grupo
  user_is_coordinator_in_group((SELECT email FROM auth.users WHERE id = auth.uid())::text, group_id)
  OR
  -- Próprio estudante
  student_id = auth.uid()
  OR
  -- Responsável pelo estudante
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id
    AND u.responsible_id = auth.uid()
  )
  OR
  -- Docente com vínculo ativo (permitindo course_id NULL)
  EXISTS (
    SELECT 1 FROM user_bonds ub
    WHERE ub.user_id = auth.uid()
    AND ub.active = true
    AND ub.type = 'Docente'
    AND (
      ub.course_id IS NULL
      OR ub.course_id IN (
        SELECT c.id FROM courses c
        WHERE c.group_id = paees.group_id
      )
    )
  )
);