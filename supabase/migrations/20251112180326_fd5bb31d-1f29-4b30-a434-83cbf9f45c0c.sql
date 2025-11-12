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

-- 4. Criar função SECURITY DEFINER para verificar se usuário tem role em grupo específico
CREATE OR REPLACE FUNCTION public.current_user_has_role_in_group(_role app_role, _group_id uuid)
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
      AND ur.group_id = _group_id
  );
$$;

-- 5. Criar políticas RLS SEM RECURSÃO usando auth.jwt() ->> 'email'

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
    FROM public.user_profiles up_target
    JOIN public.profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_target.user_id = users.id
      AND EXISTS (
        SELECT 1
        FROM public.users admin_user
        JOIN public.user_roles ur_admin ON ur_admin.user_id = admin_user.id
        WHERE admin_user.email = (auth.jwt() ->> 'email')
          AND ur_admin.role = 'group_admin'::app_role
          AND ur_admin.group_id = p_target.group_id
      )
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

-- UPDATE: Usuário pode atualizar seus próprios dados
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

-- 6. Garantir que RLS está habilitado
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;