-- ========================================
-- CORREÇÃO DEFINITIVA RLS: is_administracao_geral_admin + users
-- ========================================

-- 1. REDEFINIR is_administracao_geral_admin SEM TOCAR EM public.users
-- Usar apenas auth.users + user_roles_cache (tratar admin geral = system_admin)

-- Dropar com CASCADE pois políticas dependem da função
DROP FUNCTION IF EXISTS public.is_administracao_geral_admin(text) CASCADE;
DROP FUNCTION IF EXISTS public.is_administracao_geral_admin(uuid) CASCADE;

-- Versão por email
CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(c.is_system_admin, false)
  FROM auth.users au
  LEFT JOIN user_roles_cache c ON c.user_id = au.id
  WHERE au.email = user_email
$$;

-- Versão por user_id (para otimizar chamadas internas)
CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT COALESCE(c.is_system_admin, false)
  FROM user_roles_cache c
  WHERE c.user_id = _user_id
$$;

-- 2. SIMPLIFICAR RADICALMENTE AS POLÍTICAS DA TABELA users
-- Remover políticas granulares problemáticas

DROP POLICY IF EXISTS users_view_by_coordinator ON public.users;
DROP POLICY IF EXISTS users_view_by_group_admin ON public.users;
DROP POLICY IF EXISTS users_view_by_teacher ON public.users;
DROP POLICY IF EXISTS users_view_own ON public.users;
DROP POLICY IF EXISTS users_view_own_data ON public.users;

-- 3. RECRIAR AS POLÍTICAS ESSENCIAIS DA TABELA users

-- 3.1. Política RESTRICTIVE: autenticação obrigatória
DROP POLICY IF EXISTS require_authentication ON public.users;
CREATE POLICY require_authentication
ON public.users
AS RESTRICTIVE
FOR ALL
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

-- 3.2. Política PERMISSIVE: Admin Geral vê tudo (usando nova função corrigida)
CREATE POLICY admins_geral_view_all_users
ON public.users
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 3.3. Política PERMISSIVE: Ver a si mesmo
CREATE POLICY users_view_own_data
ON public.users
AS PERMISSIVE
FOR SELECT
USING (id = auth.uid());

-- 4. RECRIAR POLÍTICAS INSERT/UPDATE/DELETE de users para Admin Geral

DROP POLICY IF EXISTS admins_geral_insert_users ON public.users;
CREATE POLICY admins_geral_insert_users
ON public.users
AS PERMISSIVE
FOR INSERT
WITH CHECK (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

DROP POLICY IF EXISTS admins_geral_update_users ON public.users;
CREATE POLICY admins_geral_update_users
ON public.users
AS PERMISSIVE
FOR UPDATE
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
)
WITH CHECK (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

DROP POLICY IF EXISTS admins_geral_delete_users ON public.users;
CREATE POLICY admins_geral_delete_users
ON public.users
AS PERMISSIVE
FOR DELETE
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5. RECRIAR TODAS AS POLÍTICAS DE OVERRIDE EM TABELAS RELACIONADAS

-- 5.1. profiles
CREATE POLICY admins_geral_view_all_profiles
ON public.profiles
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.2. courses
CREATE POLICY admins_geral_view_all_courses
ON public.courses
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.3. user_profiles
CREATE POLICY admins_geral_view_all_user_profiles
ON public.user_profiles
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.4. user_bonds
CREATE POLICY admins_geral_view_all_user_bonds
ON public.user_bonds
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.5. user_disciplines
CREATE POLICY admins_geral_view_all_user_disciplines
ON public.user_disciplines
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.6. groups
CREATE POLICY admins_geral_view_all_groups
ON public.groups
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.7. disciplines
CREATE POLICY admins_geral_view_all_disciplines
ON public.disciplines
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.8. course_disciplines
CREATE POLICY admins_geral_view_all_course_disciplines
ON public.course_disciplines
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 5.9. course_periods
CREATE POLICY admins_geral_view_all_course_periods
ON public.course_periods
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 6. ADICIONAR POLÍTICAS DE OVERRIDE PARA OUTRAS TABELAS IMPORTANTES

-- 6.1. demands
DROP POLICY IF EXISTS admins_geral_view_all_demands ON public.demands;
CREATE POLICY admins_geral_view_all_demands
ON public.demands
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 6.2. paees
DROP POLICY IF EXISTS admins_geral_view_all_paees ON public.paees;
CREATE POLICY admins_geral_view_all_paees
ON public.paees
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 6.3. peis
DROP POLICY IF EXISTS admins_geral_view_all_peis ON public.peis;
CREATE POLICY admins_geral_view_all_peis
ON public.peis
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 6.4. permissions
DROP POLICY IF EXISTS admins_geral_view_all_permissions ON public.permissions;
CREATE POLICY admins_geral_view_all_permissions
ON public.permissions
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- 7. COMENTÁRIOS DE DOCUMENTAÇÃO
COMMENT ON FUNCTION public.is_administracao_geral_admin(text) IS 
'Verifica se usuário (por email) é admin da Administração Geral. 
Usa user_roles_cache para evitar recursão em RLS de users.';

COMMENT ON FUNCTION public.is_administracao_geral_admin(uuid) IS 
'Verifica se usuário (por ID) é admin da Administração Geral. 
Usa user_roles_cache para evitar recursão em RLS de users.';

COMMENT ON POLICY admins_geral_view_all_users ON public.users IS 
'Admin Geral vê todos os usuários (usando user_roles_cache, sem recursão)';

COMMENT ON POLICY users_view_own_data ON public.users IS 
'Qualquer usuário autenticado vê seus próprios dados';

COMMENT ON POLICY require_authentication ON public.users IS 
'RESTRICTIVE: apenas usuários autenticados podem acessar users';