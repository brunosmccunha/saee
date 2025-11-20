-- ========================================
-- CORREÇÃO CRÍTICA: RECURSÃO INFINITA + ACESSO ADMINISTRAÇÃO GERAL
-- Data: 2025-11-20
-- ========================================

-- ========================================
-- FASE 1: ROLLBACK DAS POLÍTICAS PROBLEMÁTICAS
-- ========================================

DROP POLICY IF EXISTS "users_view_own_data" ON public.users;
DROP POLICY IF EXISTS "users_view_by_global_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_by_coordinators" ON public.users;
DROP POLICY IF EXISTS "users_view_by_teachers" ON public.users;
DROP POLICY IF EXISTS "users_view_by_responsible" ON public.users;
DROP POLICY IF EXISTS "users_view_own_responsible" ON public.users;
DROP POLICY IF EXISTS "users_update_own_or_admin" ON public.users;
DROP POLICY IF EXISTS "users_delete_by_admins" ON public.users;
DROP POLICY IF EXISTS "users_insert_by_admins" ON public.users;

-- ========================================
-- FASE 2: CRIAR FUNÇÕES SECURITY DEFINER (SEM RECURSÃO)
-- ========================================

-- Função para verificar se usuário é admin do mesmo grupo QUE O TARGET
CREATE OR REPLACE FUNCTION public.is_group_admin_of_user(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = target_user_id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.group_id = p_target.group_id
      AND p_viewer.name IN ('Administradores', 'CLAI')
  )
$$;

-- Função para verificar se usuário é coordenador do aluno
CREATE OR REPLACE FUNCTION public.is_coordinator_of_student(student_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = student_id
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND c.coordenador_id = auth.uid()
  )
$$;

-- Função para verificar se usuário é professor do aluno
CREATE OR REPLACE FUNCTION public.is_teacher_of_student(student_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pa.student_id = student_id
      AND pea.teacher_id = auth.uid()
  )
$$;

-- Função para verificar se usuário pertence à "Administração Geral"
CREATE OR REPLACE FUNCTION public.is_administracao_geral_member()
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND g.name = 'Administração Geral'
      AND p.name IN ('Administradores', 'CLAI')
  )
$$;

-- ========================================
-- FASE 3: IMPLEMENTAR POLÍTICAS RLS SEGURAS
-- ========================================

-- ========================================
-- POLÍTICAS SELECT (COM PRIORIDADE PARA ADMINISTRAÇÃO GERAL)
-- ========================================

-- 1️⃣ PRIORIDADE MÁXIMA: Membros da "Administração Geral" veem TUDO
CREATE POLICY "users_administracao_geral_full_access"
ON public.users
FOR SELECT
TO authenticated
USING (is_administracao_geral_member());

-- 2️⃣ Usuário pode ver apenas seus próprios dados
CREATE POLICY "users_view_own_data"
ON public.users
FOR SELECT
TO authenticated
USING (id = auth.uid());

-- 3️⃣ Admins globais podem ver todos os usuários
CREATE POLICY "users_view_by_global_admins"
ON public.users
FOR SELECT
TO authenticated
USING (is_system_admin(auth.uid()));

-- 4️⃣ Admins de grupo podem ver usuários do seu grupo
CREATE POLICY "users_view_by_group_admins"
ON public.users
FOR SELECT
TO authenticated
USING (is_group_admin_of_user(id));

-- 5️⃣ Coordenadores podem ver estudantes dos seus cursos
CREATE POLICY "users_view_by_coordinators"
ON public.users
FOR SELECT
TO authenticated
USING (is_coordinator_of_student(id));

-- 6️⃣ Professores podem ver estudantes das suas disciplinas
CREATE POLICY "users_view_by_teachers"
ON public.users
FOR SELECT
TO authenticated
USING (is_teacher_of_student(id));

-- 7️⃣ Responsáveis podem ver menores sob sua responsabilidade
CREATE POLICY "users_view_by_responsible"
ON public.users
FOR SELECT
TO authenticated
USING (responsible_id = auth.uid());

-- 8️⃣ Menores podem ver seus responsáveis
CREATE POLICY "users_view_own_responsible"
ON public.users
FOR SELECT
TO authenticated
USING (
  id IN (
    SELECT responsible_id 
    FROM users 
    WHERE id = auth.uid() 
      AND responsible_id IS NOT NULL
  )
);

-- ========================================
-- POLÍTICAS UPDATE
-- ========================================

CREATE POLICY "users_update_own_or_admin"
ON public.users
FOR UPDATE
TO authenticated
USING (
  id = auth.uid() 
  OR is_system_admin(auth.uid())
  OR is_administracao_geral_member()
  OR is_group_admin_of_user(id)
);

-- ========================================
-- POLÍTICAS DELETE
-- ========================================

CREATE POLICY "users_delete_by_admins"
ON public.users
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR is_administracao_geral_member()
  OR is_group_admin_of_user(id)
);

-- ========================================
-- POLÍTICA INSERT
-- ========================================

CREATE POLICY "users_insert_by_admins"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR is_administracao_geral_member()
  OR EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
  )
);