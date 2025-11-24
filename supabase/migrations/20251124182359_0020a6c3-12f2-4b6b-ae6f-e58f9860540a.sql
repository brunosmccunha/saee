-- ========================================
-- MIGRATION: Fix Course Visibility - Option C
-- Giovanni vê todos os cursos do grupo mas só edita o seu
-- ========================================

BEGIN;

-- ========================================
-- PASSO 1: Criar função de validação centralizada
-- ========================================

CREATE OR REPLACE FUNCTION can_manage_course(
  _user_id UUID,
  _course_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    is_administracao_geral_admin(_user_id)
    OR
    EXISTS (
      SELECT 1 FROM courses
      WHERE id = _course_id
        AND coordenador_id = _user_id
    )
  );
$$;

COMMENT ON FUNCTION can_manage_course IS 'Verifica se usuário pode gerenciar um curso específico (coordenador ou admin geral)';

-- ========================================
-- PASSO 2: Remover política permissiva antiga
-- ========================================

DROP POLICY IF EXISTS "authenticated_view_active_courses" ON courses;

-- ========================================
-- PASSO 3: Criar políticas de SELECT granulares
-- ========================================

-- 3.1: Coordenadores veem cursos do mesmo grupo (supervisão)
CREATE POLICY "group_members_view_group_courses"
ON courses
FOR SELECT
TO authenticated
USING (
  -- Admin Geral vê tudo
  is_administracao_geral_admin(auth.uid())
  OR
  -- Coordenador vê seu curso
  coordenador_id = auth.uid()
  OR
  -- Membros do mesmo grupo veem cursos do grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = courses.group_id
  )
);

-- 3.2: Estudantes veem cursos onde estão matriculados
CREATE POLICY "students_view_enrolled_courses"
ON courses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_bonds ub
    WHERE ub.user_id = auth.uid()
      AND ub.course_id = courses.id
      AND ub.active = true
  )
);

-- 3.3: Professores veem cursos onde lecionam
CREATE POLICY "teachers_view_assigned_courses"
ON courses
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM user_disciplines ud
    JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    WHERE ud.user_id = auth.uid()
      AND cp.course_id = courses.id
      AND ud.active = true
  )
);

-- ========================================
-- PASSO 4: Proteger UPDATE - Apenas coordenador ou Admin Geral
-- ========================================

CREATE POLICY "only_coordinator_can_update_course"
ON courses
FOR UPDATE
TO authenticated
USING (
  is_administracao_geral_admin(auth.uid())
  OR
  coordenador_id = auth.uid()
)
WITH CHECK (
  is_administracao_geral_admin(auth.uid())
  OR
  coordenador_id = auth.uid()
);

-- ========================================
-- PASSO 5: Testes de Sanidade
-- ========================================

DO $$
DECLARE
  v_policy_count INT;
  v_function_exists BOOLEAN;
BEGIN
  -- Verificar se todas as 4 políticas de SELECT foram criadas
  SELECT COUNT(*) INTO v_policy_count
  FROM pg_policies
  WHERE tablename = 'courses'
    AND cmd = 'SELECT'
    AND policyname IN (
      'group_members_view_group_courses',
      'students_view_enrolled_courses', 
      'teachers_view_assigned_courses'
    );
  
  IF v_policy_count < 3 THEN
    RAISE EXCEPTION 'Falha ao criar políticas de SELECT. Esperado: 3, Criado: %', v_policy_count;
  END IF;

  -- Verificar se política de UPDATE foi criada
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'courses'
      AND cmd = 'UPDATE'
      AND policyname = 'only_coordinator_can_update_course'
  ) THEN
    RAISE EXCEPTION 'Política de UPDATE não foi criada';
  END IF;

  -- Verificar se função can_manage_course existe
  SELECT EXISTS (
    SELECT 1 FROM pg_proc 
    WHERE proname = 'can_manage_course'
  ) INTO v_function_exists;

  IF NOT v_function_exists THEN
    RAISE EXCEPTION 'Função can_manage_course não foi criada';
  END IF;

  -- Verificar se política antiga foi removida
  IF EXISTS (
    SELECT 1 FROM pg_policies
    WHERE tablename = 'courses'
      AND policyname = 'authenticated_view_active_courses'
  ) THEN
    RAISE EXCEPTION 'Política permissiva antiga não foi removida';
  END IF;

  RAISE NOTICE '✅ Todos os testes de sanidade passaram!';
  RAISE NOTICE '✅ 3 políticas SELECT criadas';
  RAISE NOTICE '✅ 1 política UPDATE criada';
  RAISE NOTICE '✅ Função can_manage_course criada';
  RAISE NOTICE '✅ Política permissiva removida';
END $$;

COMMIT;