-- ========================================
-- FASE 0: QUERIES DE DIAGNÓSTICO
-- Execute estas queries ANTES da migração para ter baseline
-- ========================================

-- 0.1. Verificar user_roles_cache do Bruno
-- SUBSTITUA 'bruno@email.com' pelo email real do Bruno
/*
SELECT 
  au.id,
  au.email,
  c.is_system_admin,
  c.roles,
  c.updated_at
FROM auth.users au
LEFT JOIN user_roles_cache c ON c.user_id = au.id
WHERE au.email = 'bruno@email.com';
*/

-- 0.2. Testar is_administracao_geral_admin atual
/*
SELECT public.is_administracao_geral_admin('bruno@email.com') as is_admin_geral;
*/

-- 0.3. Listar políticas atuais de users
/*
SELECT
  policyname,
  permissive,
  cmd,
  qual
FROM pg_policies
WHERE schemaname = 'public'
  AND tablename = 'users'
ORDER BY policyname;
*/

-- ========================================
-- FASE 1: CORRIGIR is_administracao_geral_admin
-- ========================================

-- Remover funções antigas
DROP FUNCTION IF EXISTS public.is_administracao_geral_admin(text) CASCADE;
DROP FUNCTION IF EXISTS public.is_administracao_geral_admin(uuid) CASCADE;

-- Versão por email: usa APENAS auth.users + user_roles_cache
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

-- Versão por user_id: usa APENAS user_roles_cache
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

COMMENT ON FUNCTION public.is_administracao_geral_admin(text) IS 
'Verifica se usuário é Admin Geral usando APENAS auth.users + user_roles_cache (sem recursão em public.users)';

COMMENT ON FUNCTION public.is_administracao_geral_admin(uuid) IS 
'Verifica se usuário é Admin Geral usando APENAS user_roles_cache (sem recursão em public.users)';

-- ========================================
-- FASE 2: SIMPLIFICAR RLS DE public.users
-- ========================================

-- 2.1. RESTRICTIVE: Exigir autenticação
DROP POLICY IF EXISTS require_authentication ON public.users;

CREATE POLICY require_authentication
ON public.users
AS RESTRICTIVE
FOR ALL
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

COMMENT ON POLICY require_authentication ON public.users IS 
'RESTRICTIVE: Todas as operações exigem usuário autenticado';

-- 2.2. PERMISSIVE: Admin Geral vê tudo
DROP POLICY IF EXISTS admins_geral_view_all_users ON public.users;

CREATE POLICY admins_geral_view_all_users
ON public.users
AS PERMISSIVE
FOR SELECT
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

COMMENT ON POLICY admins_geral_view_all_users ON public.users IS 
'PERMISSIVE: Admin Geral vê todos os usuários (override total)';

-- 2.3. PERMISSIVE: Ver a si mesmo (consolidar em UMA política)
DROP POLICY IF EXISTS users_view_own ON public.users;
DROP POLICY IF EXISTS users_view_own_data ON public.users;

CREATE POLICY users_view_own_data
ON public.users
AS PERMISSIVE
FOR SELECT
USING (id = auth.uid());

COMMENT ON POLICY users_view_own_data ON public.users IS 
'PERMISSIVE: Usuário vê seus próprios dados';

-- 2.4. Políticas de INSERT/UPDATE/DELETE para Admin Geral
DROP POLICY IF EXISTS admins_geral_insert_users ON public.users;
DROP POLICY IF EXISTS admins_geral_update_users ON public.users;
DROP POLICY IF EXISTS admins_geral_delete_users ON public.users;

CREATE POLICY admins_geral_insert_users
ON public.users
AS PERMISSIVE
FOR INSERT
WITH CHECK (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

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

CREATE POLICY admins_geral_delete_users
ON public.users
AS PERMISSIVE
FOR DELETE
USING (
  is_administracao_geral_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid())
  )
);

-- ========================================
-- FASE 3: GARANTIR OVERRIDES NAS TABELAS RELACIONADAS
-- ========================================

-- groups
DROP POLICY IF EXISTS admins_geral_view_all_groups ON public.groups;
CREATE POLICY admins_geral_view_all_groups
ON public.groups AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- profiles
DROP POLICY IF EXISTS admins_geral_view_all_profiles ON public.profiles;
CREATE POLICY admins_geral_view_all_profiles
ON public.profiles AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- user_profiles
DROP POLICY IF EXISTS admins_geral_view_all_user_profiles ON public.user_profiles;
CREATE POLICY admins_geral_view_all_user_profiles
ON public.user_profiles AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- courses
DROP POLICY IF EXISTS admins_geral_view_all_courses ON public.courses;
CREATE POLICY admins_geral_view_all_courses
ON public.courses AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- course_periods
DROP POLICY IF EXISTS admins_geral_view_all_course_periods ON public.course_periods;
CREATE POLICY admins_geral_view_all_course_periods
ON public.course_periods AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- course_disciplines
DROP POLICY IF EXISTS admins_geral_view_all_course_disciplines ON public.course_disciplines;
CREATE POLICY admins_geral_view_all_course_disciplines
ON public.course_disciplines AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- disciplines
DROP POLICY IF EXISTS admins_geral_view_all_disciplines ON public.disciplines;
CREATE POLICY admins_geral_view_all_disciplines
ON public.disciplines AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- user_bonds
DROP POLICY IF EXISTS admins_geral_view_all_user_bonds ON public.user_bonds;
CREATE POLICY admins_geral_view_all_user_bonds
ON public.user_bonds AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- user_disciplines
DROP POLICY IF EXISTS admins_geral_view_all_user_disciplines ON public.user_disciplines;
CREATE POLICY admins_geral_view_all_user_disciplines
ON public.user_disciplines AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- demands
DROP POLICY IF EXISTS admins_geral_view_all_demands ON public.demands;
CREATE POLICY admins_geral_view_all_demands
ON public.demands AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- permissions
DROP POLICY IF EXISTS admins_geral_view_all_permissions ON public.permissions;
CREATE POLICY admins_geral_view_all_permissions
ON public.permissions AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- paees
DROP POLICY IF EXISTS admins_geral_view_all_paees ON public.paees;
CREATE POLICY admins_geral_view_all_paees
ON public.paees AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- peis
DROP POLICY IF EXISTS admins_geral_view_all_peis ON public.peis;
CREATE POLICY admins_geral_view_all_peis
ON public.peis AS PERMISSIVE FOR SELECT
USING (is_administracao_geral_admin((SELECT email FROM auth.users WHERE id = auth.uid())));

-- ========================================
-- QUERIES DE VALIDAÇÃO PÓS-MIGRAÇÃO
-- ========================================

-- Testar função corrigida
/*
SELECT public.is_administracao_geral_admin('bruno@email.com') as funciona;
-- Deve retornar: true (se Bruno tem is_system_admin = true)
*/

-- Ver políticas finais de users
/*
SELECT policyname, permissive, cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;
-- Deve mostrar apenas: require_authentication, admins_geral_*, users_view_own_data
*/