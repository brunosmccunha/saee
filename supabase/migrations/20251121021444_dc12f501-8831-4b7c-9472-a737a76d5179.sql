-- ========================================
-- CORREÇÃO: Remover Políticas RLS Duplicadas da Tabela users
-- Objetivo: Resolver erro "An internal error occurred" no login
-- ========================================

-- Remove as 10 políticas antigas que estão duplicadas/conflitando
DROP POLICY IF EXISTS "users_administracao_geral_full_access" ON public.users;
DROP POLICY IF EXISTS "users_view_by_global_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_by_coordinators" ON public.users;
DROP POLICY IF EXISTS "users_view_by_teachers" ON public.users;
DROP POLICY IF EXISTS "users_view_by_responsible" ON public.users;
DROP POLICY IF EXISTS "users_view_own_responsible" ON public.users;

-- ========================================
-- Políticas mantidas (criadas na migração anterior):
-- ========================================
-- SELECT (6 políticas PERMISSIVE):
--   1. users_view_own_data - Usuário vê seus próprios dados
--   2. users_view_by_system_admin - Admin global vê todos
--   3. users_view_by_group_admin - Admin de grupo vê usuários do grupo
--   4. users_view_by_coordinator - Coordenador vê estudantes dos cursos
--   5. users_view_by_teacher - Professor vê estudantes das disciplinas
--   6. users_view_minors_by_guardian - Responsável vê menores sob sua guarda
--
-- INSERT:
--   - users_insert_by_admins
--
-- UPDATE:
--   - users_update_own_or_admin
--
-- DELETE:
--   - users_delete_by_admins
--
-- RESTRICTIVE:
--   - require_authentication - Bloqueia acesso anônimo
-- ========================================

-- Verificação final: listar políticas ativas na tabela users
SELECT 
  policyname,
  permissive,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public' 
  AND tablename = 'users'
ORDER BY 
  CASE 
    WHEN permissive = 'PERMISSIVE' THEN 1 
    ELSE 2 
  END,
  cmd,
  policyname;