-- =====================================================
-- CORREÇÃO DE RECURSÃO INFINITA NAS POLÍTICAS RLS
-- =====================================================

-- 1. DROP TODAS as políticas RLS existentes na tabela users
DROP POLICY IF EXISTS "users_select_admin" ON public.users;
DROP POLICY IF EXISTS "users_select_group_admin" ON public.users;
DROP POLICY IF EXISTS "users_select_self" ON public.users;
DROP POLICY IF EXISTS "users_insert_admin" ON public.users;
DROP POLICY IF EXISTS "users_insert_group_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_group_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_self" ON public.users;
DROP POLICY IF EXISTS "users_delete_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_responsible_students" ON public.users;

-- 2. DROP todas as funções relacionadas COM CASCADE
DROP FUNCTION IF EXISTS public.is_global_admin(text) CASCADE;
DROP FUNCTION IF EXISTS public.is_group_admin(text, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.current_user_has_role(text) CASCADE;
DROP FUNCTION IF EXISTS public.current_user_has_role_in_group(text, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.get_user_id_by_email(text) CASCADE;

-- 3. Criar função SECURITY DEFINER que desabilita RLS temporariamente
CREATE OR REPLACE FUNCTION public.get_user_id_by_email(_email text)
RETURNS uuid
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Desabilitar RLS temporariamente para esta transação
  SET LOCAL row_security = off;
  
  SELECT id INTO v_user_id
  FROM public.users
  WHERE email = _email
  LIMIT 1;
  
  RETURN v_user_id;
END;
$$;

-- 4. Criar função para verificar se é admin global (sem JOIN com users)
CREATE OR REPLACE FUNCTION public.is_global_admin(_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_profiles up
    JOIN public.profiles p ON p.id = up.profile_id
    JOIN public.groups g ON g.id = p.group_id
    WHERE up.user_id = public.get_user_id_by_email(_email)
      AND p.name = 'Administradores'
      AND g.name = 'Administração Geral'
  )
$$;

-- 5. Criar função para verificar se é admin de um grupo específico (sem JOIN com users)
CREATE OR REPLACE FUNCTION public.is_group_admin(_email text, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_profiles up
    JOIN public.profiles p ON p.id = up.profile_id
    WHERE up.user_id = public.get_user_id_by_email(_email)
      AND p.group_id = _group_id
      AND p.name = 'Administradores'
  )
$$;

-- 6. Recriar políticas RLS para users

-- SELECT: Admin global, admin de grupo do usuário, ou o próprio usuário
CREATE POLICY "users_select_policy"
ON public.users
FOR SELECT
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
  OR
  EXISTS (
    SELECT 1
    FROM public.user_profiles up
    JOIN public.profiles p ON p.id = up.profile_id
    WHERE up.user_id = users.id
      AND public.is_group_admin((auth.jwt() ->> 'email'), p.group_id)
  )
  OR
  email = (auth.jwt() ->> 'email')
);

-- INSERT: Apenas admin global
CREATE POLICY "users_insert_policy"
ON public.users
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- UPDATE: Admin global, admin de grupo, ou o próprio usuário
CREATE POLICY "users_update_policy"
ON public.users
FOR UPDATE
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
  OR
  EXISTS (
    SELECT 1
    FROM public.user_profiles up
    JOIN public.profiles p ON p.id = up.profile_id
    WHERE up.user_id = users.id
      AND public.is_group_admin((auth.jwt() ->> 'email'), p.group_id)
  )
  OR
  email = (auth.jwt() ->> 'email')
)
WITH CHECK (
  public.is_global_admin((auth.jwt() ->> 'email'))
  OR
  EXISTS (
    SELECT 1
    FROM public.user_profiles up
    JOIN public.profiles p ON p.id = up.profile_id
    WHERE up.user_id = users.id
      AND public.is_group_admin((auth.jwt() ->> 'email'), p.group_id)
  )
  OR
  email = (auth.jwt() ->> 'email')
);

-- DELETE: Apenas admin global
CREATE POLICY "users_delete_policy"
ON public.users
FOR DELETE
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- 7. Recriar políticas RLS para user_disciplines que foram dropadas

-- SELECT: Usuários podem ver relacionamentos do seu grupo ou admin global
CREATE POLICY "Usuários podem ver relacionamentos do seu grupo"
ON public.user_disciplines
FOR SELECT
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
  OR
  EXISTS (
    SELECT 1
    FROM public.users u
    JOIN public.user_profiles up ON up.user_id = u.id
    JOIN public.profiles p ON p.id = up.profile_id
    WHERE u.email = (auth.jwt() ->> 'email')
      AND public.is_group_admin((auth.jwt() ->> 'email'), p.group_id)
  )
  OR
  user_id = public.get_user_id_by_email((auth.jwt() ->> 'email'))
);

-- INSERT: Apenas admins
CREATE POLICY "Admins podem inserir relacionamentos"
ON public.user_disciplines
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- UPDATE: Apenas admins
CREATE POLICY "Admins podem atualizar relacionamentos"
ON public.user_disciplines
FOR UPDATE
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- DELETE: Apenas admins
CREATE POLICY "Admins podem deletar relacionamentos"
ON public.user_disciplines
FOR DELETE
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- 8. Recriar políticas RLS para disciplines que foram dropadas

-- UPDATE: Apenas admins
CREATE POLICY "Admins podem atualizar disciplinas"
ON public.disciplines
FOR UPDATE
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- DELETE: Apenas admins
CREATE POLICY "Admins podem deletar disciplinas"
ON public.disciplines
FOR DELETE
TO authenticated
USING (
  public.is_global_admin((auth.jwt() ->> 'email'))
);

-- 9. Garantir que RLS está habilitado
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.user_disciplines ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.disciplines ENABLE ROW LEVEL SECURITY;