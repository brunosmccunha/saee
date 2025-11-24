-- ========================================
-- COORDENADORES: Visualizar estudantes, docentes e isolar cursos
-- Data: 2025-11-24
-- Resolve 3 problemas do Giovanni:
-- 1. PAEE consolidado não carregava (faltava ver estudantes)
-- 2. Docentes zerados (faltava ver docentes)
-- 3. Via cursos de outros coordenadores (política permissiva demais)
-- ========================================

-- ========================================
-- POLÍTICA 1: Coordenadores veem estudantes dos cursos que coordenam
-- ========================================
CREATE POLICY "coordinators_view_course_students"
ON users
FOR SELECT
TO authenticated
USING (
  type = 'Estudante'
  AND EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = users.id
      AND ub.active = true
      AND c.coordenador_id = auth.uid()
  )
);

-- ========================================
-- POLÍTICA 2: Coordenadores veem docentes das disciplinas dos cursos que coordenam
-- ========================================
CREATE POLICY "coordinators_view_course_teachers"
ON users
FOR SELECT
TO authenticated
USING (
  type IN ('Docente', 'Servidor')
  AND EXISTS (
    SELECT 1
    FROM user_disciplines ud
    JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE ud.user_id = users.id
      AND ud.active = true
      AND cd.active = true
      AND c.coordenador_id = auth.uid()
  )
);

-- ========================================
-- POLÍTICA 3: Remover política permissiva e criar isolamento de cursos
-- ========================================

-- Remover política permissiva que permitia qualquer autenticado ver todos os cursos
DROP POLICY IF EXISTS "authenticated_view_active_courses" ON courses;

-- Nova política: Coordenadores veem APENAS os cursos que coordenam
CREATE POLICY "coordinators_view_own_courses_only"
ON courses
FOR SELECT
TO authenticated
USING (
  coordenador_id = auth.uid()
);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Giovanni vê PAEE de Alícia (Política 1: ver estudantes)
-- ✅ Giovanni vê docentes de Informática (Política 2: ver docentes)
-- ✅ Giovanni vê APENAS Informática, NÃO vê Administração (Política 3: isolamento)
-- ✅ Bruno (Admin Geral): Sem regressões (tem política própria)
-- ✅ Alysson (Admin Grupo): Sem regressões (tem política própria)
-- ========================================