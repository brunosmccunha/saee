-- ========================================
-- ROLLBACK: Remover políticas que causaram recursão infinita
-- Data: 2025-11-24
-- Motivo: Políticas em users fazem JOIN com courses,
--         causando loop infinito ao verificar coordenador_id
-- ========================================

-- Remover as 3 políticas problemáticas
DROP POLICY IF EXISTS "coordinators_view_course_students" ON users;
DROP POLICY IF EXISTS "coordinators_view_course_teachers" ON users;
DROP POLICY IF EXISTS "coordinators_view_own_courses_only" ON courses;

-- Restaurar política anterior em courses (permissiva, mas funcionava)
CREATE POLICY "authenticated_view_active_courses"
ON courses
FOR SELECT
TO authenticated
USING (active = true);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Erro 500 resolvido
-- ✅ Bruno volta a acessar normalmente
-- ⚠️ Giovanni ainda terá os problemas anteriores:
--    - Não vê PAEE consolidado
--    - Não vê docentes
--    - Vê cursos de outros coordenadores
-- 🔄 Nova abordagem necessária (sem JOINs recursivos)
-- ========================================