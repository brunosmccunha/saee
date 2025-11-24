-- ========================================
-- ROLLBACK EMERGENCIAL: Remove policies com recursão infinita
-- Issue: Erro 500 (42P17) - infinite recursion detected in policy
-- Causa: Circular dependency entre courses <-> user_bonds
-- ========================================

-- Remove política problemática #1: estudantes + user_bonds (recursão)
DROP POLICY IF EXISTS "students_view_enrolled_courses" ON courses;

-- Remove política problemática #2: professores + user_bonds (recursão)
DROP POLICY IF EXISTS "teachers_view_assigned_courses" ON courses;

-- ========================================
-- POLICIES MANTIDAS (SEGURAS):
-- ✅ admins_geral_view_all_courses
-- ✅ coordinators_view_own_courses  
-- ✅ group_members_view_group_courses
-- ✅ only_coordinator_can_update_course
-- ========================================

-- Validação: courses deve ser acessível novamente
DO $$
BEGIN
  -- Testa query básica sem recursão
  PERFORM COUNT(*) FROM courses WHERE active = true;
  
  RAISE NOTICE '✅ Rollback emergencial concluído - sistema recuperado';
END $$;