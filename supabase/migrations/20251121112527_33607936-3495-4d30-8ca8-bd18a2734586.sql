-- ============================================================================
-- CORREÇÃO DEFINITIVA DE RLS - FASE 3: SIMPLIFICAÇÃO E OVERRIDE ADMIN GERAL
-- ============================================================================

-- ==========================
-- 1. SIMPLIFICAR POLÍTICAS DA TABELA USERS
-- ==========================

-- Remover políticas obsoletas ou duplicadas
DROP POLICY IF EXISTS "users_view_by_global_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admin_v2" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_coordinator_v2" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_teacher_v2" ON public.users;

-- Garantir que a política de admin geral existe e tem prioridade
DROP POLICY IF EXISTS "admins_geral_view_all_users" ON public.users;
CREATE POLICY "admins_geral_view_all_users"
ON public.users
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- Garantir política de visualização própria
DROP POLICY IF EXISTS "users_view_own" ON public.users;
CREATE POLICY "users_view_own"
ON public.users
FOR SELECT
USING (
  email = (SELECT email FROM auth.users WHERE id = auth.uid())
);

-- Simplificar política de admin de grupo (sem depender de users recursivamente)
DROP POLICY IF EXISTS "users_view_by_group_admin" ON public.users;
CREATE POLICY "users_view_by_group_admin"
ON public.users
FOR SELECT
USING (
  -- Verificar se o usuário autenticado é admin de algum grupo que contenha o user sendo visualizado
  EXISTS (
    SELECT 1
    FROM user_profiles up1
    JOIN profiles p1 ON p1.id = up1.profile_id
    WHERE up1.user_id = auth.uid()
      AND user_is_group_admin(auth.uid(), p1.group_id)
      AND EXISTS (
        SELECT 1
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = users.id
          AND p2.group_id = p1.group_id
      )
  )
);

-- ==========================
-- 2. GARANTIR OVERRIDE EM TABELAS RELACIONADAS
-- ==========================

-- USER_PROFILES: Admin geral vê todos os vínculos
DROP POLICY IF EXISTS "admins_geral_view_all_user_profiles" ON public.user_profiles;
CREATE POLICY "admins_geral_view_all_user_profiles"
ON public.user_profiles
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- USER_BONDS: Admin geral vê todos os vínculos
DROP POLICY IF EXISTS "admins_geral_view_all_user_bonds" ON public.user_bonds;
CREATE POLICY "admins_geral_view_all_user_bonds"
ON public.user_bonds
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- USER_DISCIPLINES: Admin geral vê todas as disciplinas de usuários
DROP POLICY IF EXISTS "admins_geral_view_all_user_disciplines" ON public.user_disciplines;
CREATE POLICY "admins_geral_view_all_user_disciplines"
ON public.user_disciplines
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- GROUPS: Admin geral vê todos os grupos
DROP POLICY IF EXISTS "admins_geral_view_all_groups" ON public.groups;
CREATE POLICY "admins_geral_view_all_groups"
ON public.groups
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- DISCIPLINES: Admin geral vê todas as disciplinas
DROP POLICY IF EXISTS "admins_geral_view_all_disciplines" ON public.disciplines;
CREATE POLICY "admins_geral_view_all_disciplines"
ON public.disciplines
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- COURSE_DISCIPLINES: Admin geral vê todos os vínculos curso-disciplina
DROP POLICY IF EXISTS "admins_geral_view_all_course_disciplines" ON public.course_disciplines;
CREATE POLICY "admins_geral_view_all_course_disciplines"
ON public.course_disciplines
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- COURSE_PERIODS: Admin geral vê todos os períodos
DROP POLICY IF EXISTS "admins_geral_view_all_course_periods" ON public.course_periods;
CREATE POLICY "admins_geral_view_all_course_periods"
ON public.course_periods
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- ==========================
-- 3. COMENTÁRIOS E VALIDAÇÃO
-- ==========================

COMMENT ON POLICY "admins_geral_view_all_users" ON public.users IS 
'Administração Geral tem acesso total a todos os usuários - prioridade máxima';

COMMENT ON POLICY "admins_geral_view_all_user_profiles" ON public.user_profiles IS 
'Administração Geral visualiza todos os vínculos usuário-perfil';

COMMENT ON POLICY "admins_geral_view_all_user_bonds" ON public.user_bonds IS 
'Administração Geral visualiza todos os vínculos usuário-curso';