-- ============================================================================
-- CORREÇÃO DEFINITIVA: Eliminar TODAS as recursões RLS
-- Data: 2025-11-21
-- Objetivo: Criar funções security definer e recriar políticas RLS problemáticas
-- ============================================================================

-- PARTE 1: Criar funções security definer para quebrar ciclos
-- ============================================================================

-- Função: Verificar se usuário é admin de um grupo
CREATE OR REPLACE FUNCTION public.user_is_group_admin(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
$$;

COMMENT ON FUNCTION public.user_is_group_admin(uuid, uuid) IS 
'Verifica se usuário é admin/CLAI de um grupo. SECURITY DEFINER para evitar recursão RLS.';

-- Função: Verificar se usuário pertence a um curso
CREATE OR REPLACE FUNCTION public.user_belongs_to_course(_user_id uuid, _course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_bonds
    WHERE user_id = _user_id
      AND course_id = _course_id
      AND type = 'Estudante'
      AND active = true
  )
$$;

COMMENT ON FUNCTION public.user_belongs_to_course(uuid, uuid) IS 
'Verifica se usuário está matriculado em um curso. SECURITY DEFINER para evitar recursão RLS.';

-- Função: Verificar se usuário é professor de disciplina de um estudante
CREATE OR REPLACE FUNCTION public.user_is_teacher_of_student(_teacher_id uuid, _student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_disciplines ud
    JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN user_bonds ub ON ub.course_id = cp.course_id
    WHERE ud.user_id = _teacher_id
      AND ud.active = true
      AND ub.user_id = _student_id
      AND ub.type = 'Estudante'
      AND ub.active = true
  )
$$;

COMMENT ON FUNCTION public.user_is_teacher_of_student(uuid, uuid) IS 
'Verifica se professor leciona para um estudante. SECURITY DEFINER para evitar recursão RLS.';

-- PARTE 2: Recriar políticas da tabela users SEM recursão
-- ============================================================================

DROP POLICY IF EXISTS users_view_by_group_admin ON public.users;
DROP POLICY IF EXISTS users_view_by_coordinator ON public.users;
DROP POLICY IF EXISTS users_view_by_teacher ON public.users;

-- Policy: Group admins veem usuários do seu grupo
CREATE POLICY users_view_by_group_admin
ON public.users
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM user_profiles up_target
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_target.user_id = users.id
      AND user_is_group_admin(auth.uid(), p_target.group_id)
  )
);

-- Policy: Coordenadores veem estudantes dos seus cursos
CREATE POLICY users_view_by_coordinator
ON public.users
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.coordenador_id = auth.uid()
      AND user_belongs_to_course(users.id, c.id)
  )
);

-- Policy: Professores veem estudantes das suas disciplinas
CREATE POLICY users_view_by_teacher
ON public.users
FOR SELECT
USING (
  user_is_teacher_of_student(auth.uid(), users.id)
);

-- PARTE 3: Corrigir políticas de course_disciplines
-- ============================================================================

DROP POLICY IF EXISTS students_view_course_disciplines ON public.course_disciplines;
DROP POLICY IF EXISTS teachers_view_assigned_disciplines ON public.course_disciplines;

-- Policy: Estudantes veem disciplinas dos cursos onde estão matriculados
CREATE POLICY students_view_course_disciplines
ON public.course_disciplines
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM course_periods cp
    WHERE cp.id = course_disciplines.course_period_id
      AND user_belongs_to_course(auth.uid(), cp.course_id)
  )
);

-- Policy: Professores veem disciplinas que lecionam
CREATE POLICY teachers_view_assigned_disciplines
ON public.course_disciplines
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM user_disciplines ud
    WHERE ud.user_id = auth.uid()
      AND ud.discipline_id = course_disciplines.discipline_id
      AND ud.active = true
  )
);