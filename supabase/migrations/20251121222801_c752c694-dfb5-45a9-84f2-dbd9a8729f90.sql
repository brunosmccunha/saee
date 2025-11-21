-- ========================================
-- Permitir visualizar coordenadores de cursos
-- ========================================

-- Política para permitir ver coordenadores de cursos
-- (necessário para exibir nome do coordenador no PEI)
CREATE POLICY "users_view_course_coordinators"
ON users
FOR SELECT
TO authenticated
USING (
  -- Admin Geral vê todos
  is_administracao_geral_admin(auth.uid())
  OR
  -- Ver coordenadores de cursos do mesmo grupo
  EXISTS (
    SELECT 1 FROM courses c
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE c.coordenador_id = users.id
    AND c.group_id = p.group_id
  )
  OR
  -- Ver a si mesmo
  id = auth.uid()
  OR
  -- Ver responsáveis de menores que guarda
  responsible_id = auth.uid()
);