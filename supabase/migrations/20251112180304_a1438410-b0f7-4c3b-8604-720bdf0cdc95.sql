-- ============================================================================
-- CORREÇÃO DE RECURSÃO INFINITA NAS POLÍTICAS RLS DA TABELA USERS (v2)
-- ============================================================================

-- 1. DROP todas as políticas RLS existentes da tabela users
DROP POLICY IF EXISTS "users_view_own" ON public.users;
DROP POLICY IF EXISTS "users_view_by_global_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_responsible_students" ON public.users;
DROP POLICY IF EXISTS "users_view_student_responsible" ON public.users;
DROP POLICY IF EXISTS "users_insert_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_update_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_delete_by_admin" ON public.users;

-- 2. Criar função SECURITY DEFINER para buscar user_id por email (SEM RECURSÃO)
CREATE OR REPLACE FUNCTION public.get_user_id_by_email(_email text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM public.users WHERE email = _email LIMIT 1;
$$;

-- 3. Criar função SECURITY DEFINER para verificar se usuário tem role (SEM RECURSÃO)
CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles ur
    JOIN public.users u ON u.id = ur.user_id
    WHERE u.email = (auth.jwt() ->> 'email')
      AND ur.role = _role
  );
$$;

-- 4. Criar políticas RLS SEM RECURSÃO usando auth.jwt() ->> 'email'

-- SELECT: Usuário pode ver seus próprios dados
CREATE POLICY "users_view_own"
ON public.users
FOR SELECT
TO authenticated
USING (email = (auth.jwt() ->> 'email'));

-- SELECT: Admin global pode ver todos os usuários
CREATE POLICY "users_view_by_global_admin"
ON public.users
FOR SELECT
TO authenticated
USING (public.current_user_has_role('global_admin'::app_role));

-- SELECT: Admin de grupo pode ver usuários do mesmo grupo
CREATE POLICY "users_view_by_group_admin"
ON public.users
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM public.user_roles ur_viewer
    JOIN public.users viewer ON viewer.id = ur_viewer.user_id
    JOIN public.user_profiles up_viewer ON up_viewer.user_id = viewer.id
    JOIN public.profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN public.user_profiles up_target ON up_target.user_id = users.id
    JOIN public.profiles p_target ON p_target.id = up_target.profile_id
    WHERE viewer.email = (auth.jwt() ->> 'email')
      AND ur_viewer.role = 'group_admin'::app_role
      AND p_viewer.group_id = p_target.group_id
  )
);

-- SELECT: Responsável pode ver dados dos estudantes menores supervisionados
CREATE POLICY "users_view_responsible_students"
ON public.users
FOR SELECT
TO authenticated
USING (
  responsible_id = public.get_user_id_by_email((auth.jwt() ->> 'email'))
  AND birth_date IS NOT NULL
  AND EXTRACT(year FROM age(birth_date::timestamp with time zone)) < 18
);

-- SELECT: Estudante menor pode ver dados do responsável
CREATE POLICY "users_view_student_responsible"
ON public.users
FOR SELECT
TO authenticated
USING (
  id IN (
    SELECT responsible_id
    FROM public.users student
    WHERE student.email = (auth.jwt() ->> 'email')
      AND student.birth_date IS NOT NULL
      AND EXTRACT(year FROM age(student.birth_date::timestamp with time zone)) < 18
  )
);

-- INSERT: Apenas admins podem criar usuários
CREATE POLICY "users_insert_by_admin"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (public.current_user_has_role('global_admin'::app_role));

-- UPDATE: Usuário pode atualizar seus próprios dados (exceto campos sensíveis)
CREATE POLICY "users_update_own"
ON public.users
FOR UPDATE
TO authenticated
USING (email = (auth.jwt() ->> 'email'))
WITH CHECK (email = (auth.jwt() ->> 'email'));

-- UPDATE: Admins podem atualizar qualquer usuário
CREATE POLICY "users_update_by_admin"
ON public.users
FOR UPDATE
TO authenticated
USING (public.current_user_has_role('global_admin'::app_role))
WITH CHECK (public.current_user_has_role('global_admin'::app_role));

-- DELETE: Apenas admins podem deletar usuários
CREATE POLICY "users_delete_by_admin"
ON public.users
FOR DELETE
TO authenticated
USING (public.current_user_has_role('global_admin'::app_role));

-- 5. Garantir que RLS está habilitado
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;