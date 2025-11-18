
-- =============================================
-- FIX: Permitir SELECT em user_bonds durante INSERT em peis
-- Problema: Coordenadores precisam ver bonds de alunos para criar PEIs
-- =============================================

DROP POLICY IF EXISTS "user_bonds_select_policy" ON user_bonds;

CREATE POLICY "user_bonds_select_policy" ON user_bonds
FOR SELECT
USING (
  can_view_user_bond(user_id, auth.uid())
  -- CRÍTICO: Coordenadores podem ver bonds de alunos em seus cursos
  OR (EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.id = user_bonds.course_id
    AND c.coordenador_id = auth.uid()
  ))
  -- CRÍTICO: Admins de grupo podem ver bonds do grupo
  OR (EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.id = user_bonds.course_id
    AND user_is_group_admin(auth.uid(), c.group_id)
  ))
);

COMMENT ON POLICY "user_bonds_select_policy" ON user_bonds IS 
'[FIX v2] Permite coordenadores e admins de grupo verem bonds para criar PEIs.';
