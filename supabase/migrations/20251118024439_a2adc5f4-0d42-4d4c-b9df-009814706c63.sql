
-- =============================================
-- FIX: Eliminar recursão infinita em user_bonds
-- Remover can_view_user_bond e usar verificações diretas
-- =============================================

DROP POLICY IF EXISTS "user_bonds_select_policy" ON user_bonds;

CREATE POLICY "user_bonds_select_policy" ON user_bonds
FOR SELECT
USING (
  -- 1. Próprio usuário pode ver seus bonds
  (user_id = auth.uid())
  
  -- 2. System admins podem ver tudo
  OR is_system_admin(auth.uid())
  
  -- 3. Coordenadores podem ver bonds de alunos em seus cursos
  OR (EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.id = user_bonds.course_id
    AND c.coordenador_id = auth.uid()
  ))
  
  -- 4. Admins de grupo podem ver bonds do grupo
  OR (EXISTS (
    SELECT 1
    FROM courses c
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE c.id = user_bonds.course_id
    AND p.group_id = c.group_id
    AND p.name IN ('Administradores', 'CLAI')
  ))
);

COMMENT ON POLICY "user_bonds_select_policy" ON user_bonds IS 
'[FIX v3] Permite ver bonds sem recursão - coordenadores e admins de grupo.';
