-- ============================================================================
-- CORREÇÃO DEFINITIVA RLS - FASE 2: Admins Gerais + Políticas Faltantes
-- ============================================================================

-- PARTE 1: Adicionar política de admin geral em USERS (prioridade máxima)
-- ============================================================================

DROP POLICY IF EXISTS admins_geral_view_all_users ON public.users;
CREATE POLICY admins_geral_view_all_users
ON public.users
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

COMMENT ON POLICY admins_geral_view_all_users ON public.users IS 
'Admin da Administração Geral vê TODOS os usuários. Política de prioridade máxima.';

-- PARTE 2: Criar políticas RLS para PROFILES (tabela estava sem RLS)
-- ============================================================================

DROP POLICY IF EXISTS admins_geral_view_all_profiles ON public.profiles;
CREATE POLICY admins_geral_view_all_profiles
ON public.profiles
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

DROP POLICY IF EXISTS group_admins_view_group_profiles ON public.profiles;
CREATE POLICY group_admins_view_group_profiles
ON public.profiles
FOR SELECT
USING (
  user_is_group_admin(auth.uid(), group_id)
);

DROP POLICY IF EXISTS users_view_own_profiles ON public.profiles;
CREATE POLICY users_view_own_profiles
ON public.profiles
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_profiles
    WHERE user_id = auth.uid()
      AND profile_id = profiles.id
  )
);

COMMENT ON POLICY admins_geral_view_all_profiles ON public.profiles IS 
'Admin da Administração Geral vê TODOS os perfis.';

COMMENT ON POLICY group_admins_view_group_profiles ON public.profiles IS 
'Admins de grupo veem perfis do seu grupo.';

COMMENT ON POLICY users_view_own_profiles ON public.profiles IS 
'Usuários veem perfis aos quais pertencem.';

-- PARTE 3: Criar políticas RLS para COURSES (tabela estava sem RLS)
-- ============================================================================

DROP POLICY IF EXISTS admins_geral_view_all_courses ON public.courses;
CREATE POLICY admins_geral_view_all_courses
ON public.courses
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

DROP POLICY IF EXISTS coordinators_view_own_courses ON public.courses;
CREATE POLICY coordinators_view_own_courses
ON public.courses
FOR SELECT
USING (
  coordenador_id = auth.uid()
);

DROP POLICY IF EXISTS authenticated_view_active_courses ON public.courses;
CREATE POLICY authenticated_view_active_courses
ON public.courses
FOR SELECT
USING (
  active = true AND auth.uid() IS NOT NULL
);

COMMENT ON POLICY admins_geral_view_all_courses ON public.courses IS 
'Admin da Administração Geral vê TODOS os cursos.';

COMMENT ON POLICY coordinators_view_own_courses ON public.courses IS 
'Coordenadores veem cursos que coordenam.';

COMMENT ON POLICY authenticated_view_active_courses ON public.courses IS 
'Usuários autenticados veem cursos ativos.';

-- PARTE 4: Atualizar can_view_group() para incluir admins gerais
-- ============================================================================

CREATE OR REPLACE FUNCTION public.can_view_group(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin geral vê todos os grupos
    is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = _user_id))
  OR
    -- Admin de grupo específico
    user_is_group_admin(_user_id, _group_id)
  OR
    -- Usuário é membro do grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = _user_id
        AND p.group_id = _group_id
    )
$$;

COMMENT ON FUNCTION public.can_view_group(uuid, uuid) IS 
'Verifica se usuário pode ver grupo. Admins gerais veem todos os grupos.';

-- PARTE 5: Ajustar user_belongs_to_course() com search_path explícito
-- ============================================================================

CREATE OR REPLACE FUNCTION public.user_belongs_to_course(_user_id uuid, _course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_bonds
    WHERE user_id = _user_id
      AND course_id = _course_id
      AND type = 'Estudante'
      AND active = true
  )
$$;

-- PARTE 6: Ajustar user_is_teacher_of_student() com search_path explícito
-- ============================================================================

CREATE OR REPLACE FUNCTION public.user_is_teacher_of_student(_teacher_id uuid, _student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_disciplines ud
    JOIN public.course_disciplines cd ON cd.discipline_id = ud.discipline_id
    JOIN public.course_periods cp ON cp.id = cd.course_period_id
    JOIN public.user_bonds ub ON ub.course_id = cp.course_id
    WHERE ud.user_id = _teacher_id
      AND ud.active = true
      AND ub.user_id = _student_id
      AND ub.type = 'Estudante'
      AND ub.active = true
  )
$$;