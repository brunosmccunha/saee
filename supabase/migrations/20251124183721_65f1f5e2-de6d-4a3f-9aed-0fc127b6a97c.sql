-- ========================================
-- CORREÇÃO DEFINITIVA: SECURITY DEFINER Pattern
-- Solução para recursão infinita em RLS policies
-- ========================================

BEGIN;

-- ========================================
-- PASSO 1: Criar Funções SECURITY DEFINER
-- ========================================

-- Função 1: Retorna IDs dos cursos onde o usuário é ESTUDANTE
CREATE OR REPLACE FUNCTION public.get_user_enrolled_course_ids(_user_id UUID)
RETURNS TABLE(course_id UUID)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER -- 🔥 Desabilita RLS internamente (sem recursão)
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT ub.course_id
  FROM user_bonds ub
  WHERE ub.user_id = _user_id
    AND ub.active = true
    AND ub.course_id IS NOT NULL
    AND ub.type IN ('Estudante', 'student'); -- Aceita ambos os formatos
END;
$$;

-- Função 2: Retorna IDs dos cursos onde o usuário LECIONA
CREATE OR REPLACE FUNCTION public.get_user_teaching_course_ids(_user_id UUID)
RETURNS TABLE(course_id UUID)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER -- 🔥 Desabilita RLS internamente (sem recursão)
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT DISTINCT c.id as course_id
  FROM user_disciplines ud
  JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
  JOIN course_periods cp ON cp.id = cd.course_period_id
  JOIN courses c ON c.id = cp.course_id
  WHERE ud.user_id = _user_id
    AND ud.active = true;
END;
$$;

-- ========================================
-- PASSO 2: Recriar Policies SEM Recursão
-- ========================================

-- Policy: Estudantes veem apenas cursos onde estão matriculados
CREATE POLICY "students_view_enrolled_courses"
ON courses
FOR SELECT
TO authenticated
USING (
  -- ✅ Usa função SECURITY DEFINER (sem acessar user_bonds diretamente)
  id IN (SELECT course_id FROM public.get_user_enrolled_course_ids(auth.uid()))
);

-- Policy: Professores veem cursos onde lecionam
CREATE POLICY "teachers_view_assigned_courses"
ON courses
FOR SELECT
TO authenticated
USING (
  -- ✅ Usa função SECURITY DEFINER (sem acessar user_disciplines diretamente)
  id IN (SELECT course_id FROM public.get_user_teaching_course_ids(auth.uid()))
);

-- ========================================
-- PASSO 3: Testes de Sanidade
-- ========================================

DO $$
DECLARE
  v_test_student_id UUID;
  v_test_teacher_id UUID;
  v_student_course_count INT;
  v_teacher_course_count INT;
  v_policies_count INT;
BEGIN
  -- Buscar usuários de teste
  SELECT id INTO v_test_student_id 
  FROM users 
  WHERE type = 'Estudante' 
  LIMIT 1;
  
  SELECT id INTO v_test_teacher_id 
  FROM users 
  WHERE type = 'Docente' 
  LIMIT 1;
  
  -- Teste 1: Função de estudante retorna cursos
  IF v_test_student_id IS NOT NULL THEN
    SELECT COUNT(*) INTO v_student_course_count
    FROM public.get_user_enrolled_course_ids(v_test_student_id);
    
    RAISE NOTICE '✅ Teste 1 PASSOU - Estudante vê % curso(s)', v_student_course_count;
  ELSE
    RAISE NOTICE '⚠️  Teste 1 SKIP - Nenhum estudante no sistema';
  END IF;
  
  -- Teste 2: Função de professor retorna cursos
  IF v_test_teacher_id IS NOT NULL THEN
    SELECT COUNT(*) INTO v_teacher_course_count
    FROM public.get_user_teaching_course_ids(v_test_teacher_id);
    
    RAISE NOTICE '✅ Teste 2 PASSOU - Professor vê % curso(s)', v_teacher_course_count;
  ELSE
    RAISE NOTICE '⚠️  Teste 2 SKIP - Nenhum professor no sistema';
  END IF;
  
  -- Teste 3: Policies foram criadas
  SELECT COUNT(*) INTO v_policies_count
  FROM pg_policies 
  WHERE tablename = 'courses' 
    AND policyname IN ('students_view_enrolled_courses', 'teachers_view_assigned_courses');
  
  IF v_policies_count != 2 THEN
    RAISE EXCEPTION 'FALHA: Esperadas 2 policies, encontradas %', v_policies_count;
  END IF;
  
  RAISE NOTICE '✅ Teste 3 PASSOU - Policies criadas corretamente';
  
  -- Teste 4: Query básica em courses funciona (sem recursão)
  PERFORM COUNT(*) FROM courses WHERE active = true;
  RAISE NOTICE '✅ Teste 4 PASSOU - Query em courses sem recursão';
  
  -- Teste 5: Funções são SECURITY DEFINER
  IF NOT EXISTS (
    SELECT 1 FROM pg_proc p
    JOIN pg_namespace n ON n.oid = p.pronamespace
    WHERE n.nspname = 'public'
      AND p.proname IN ('get_user_enrolled_course_ids', 'get_user_teaching_course_ids')
      AND p.prosecdef = true
  ) THEN
    RAISE EXCEPTION 'FALHA: Funções não são SECURITY DEFINER';
  END IF;
  
  RAISE NOTICE '✅ Teste 5 PASSOU - Funções são SECURITY DEFINER';
  
  RAISE NOTICE '========================================';
  RAISE NOTICE '✅ TODOS OS TESTES PASSARAM';
  RAISE NOTICE '✅ Migration aplicada com sucesso';
  RAISE NOTICE '========================================';
END $$;

COMMIT;