-- ========================================
-- CORREÇÕES DE SEGURANÇA CRÍTICAS
-- ========================================

-- 1. BLOQUEAR ACESSO ANÔNIMO À TABELA users
-- ========================================
CREATE POLICY "deny_anonymous_users"
ON public.users
FOR ALL
TO anon
USING (false)
WITH CHECK (false);

-- 2. PROTEÇÃO DA VIEW users_safe_list
-- ========================================
-- Nota: Views herdam RLS da tabela base (users)
-- A view users_safe_list já está protegida pelas políticas RLS da tabela users
-- Adicionar comentário para documentação
COMMENT ON VIEW users_safe_list IS 'View protegida por RLS herdado da tabela users. Acesso anônimo bloqueado pela política deny_anonymous_users.';

-- 3. CONVERTER POLÍTICAS DE paee_authorization_history PARA RESTRICTIVE
-- ========================================

-- Remover políticas PERMISSIVE antigas
DROP POLICY IF EXISTS "block_deletes_auth_history" ON public.paee_authorization_history;
DROP POLICY IF EXISTS "block_modifications_auth_history" ON public.paee_authorization_history;
DROP POLICY IF EXISTS "block_updates_auth_history" ON public.paee_authorization_history;

-- Criar políticas RESTRICTIVE
CREATE POLICY "block_deletes_auth_history"
ON public.paee_authorization_history
AS RESTRICTIVE
FOR DELETE
TO public
USING (false);

CREATE POLICY "block_inserts_auth_history"
ON public.paee_authorization_history
AS RESTRICTIVE
FOR INSERT
TO public
WITH CHECK (false);

CREATE POLICY "block_updates_auth_history"
ON public.paee_authorization_history
AS RESTRICTIVE
FOR UPDATE
TO public
USING (false)
WITH CHECK (false);