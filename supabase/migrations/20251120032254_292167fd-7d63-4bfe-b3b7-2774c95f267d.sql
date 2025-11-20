-- ==========================================
-- CORREÇÃO CRÍTICA: Restaurar Privilégios em public.users
-- Concede privilégios básicos para authenticated
-- Mantém anon bloqueado e todas as políticas RLS ativas
-- ==========================================

-- PASSO 1: Conceder privilégios básicos para usuários autenticados
GRANT SELECT, INSERT, UPDATE, DELETE
ON public.users
TO authenticated;

-- PASSO 2: Garantir que anon não tem privilégios diretos
-- (Combinado com a política RESTRICTIVE block_anonymous_users_restrictive)
REVOKE ALL ON public.users FROM anon;

-- PASSO 3: Documentar a intenção
COMMENT ON TABLE public.users IS 
'Tabela de usuários do sistema. Acesso controlado por RLS com privilégios básicos apenas para authenticated. Role anon completamente bloqueada por RESTRICTIVE policy e REVOKE.';

-- PASSO 4: Verificação (apenas para documentação - não executa em migration)
-- Para testar após aplicar:
-- SELECT 
--   has_table_privilege('authenticated', 'public.users', 'select') as auth_can_select,
--   has_table_privilege('authenticated', 'public.users', 'insert') as auth_can_insert,
--   has_table_privilege('authenticated', 'public.users', 'update') as auth_can_update,
--   has_table_privilege('authenticated', 'public.users', 'delete') as auth_can_delete,
--   has_table_privilege('anon', 'public.users', 'select') as anon_can_select;
-- Esperado: auth_* = true, anon_* = false