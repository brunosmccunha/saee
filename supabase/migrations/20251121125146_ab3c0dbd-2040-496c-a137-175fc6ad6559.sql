-- ========================================
-- MIGRATION: Restaurar GRANTs em users e activation_codes
-- ========================================
-- Objetivo: Permitir que role 'authenticated' acesse users e activation_codes
-- mantendo RLS ativo para filtrar dados conforme políticas existentes.

-- 1. Restaurar privilégios em public.users para authenticated
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.users TO authenticated;

-- 2. Restaurar privilégios em public.activation_codes para authenticated
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLE public.activation_codes TO authenticated;

-- 3. Garantir que anon continua bloqueado (não dar GRANT)
-- (Nada a fazer, apenas documentar que anon NÃO tem acesso direto)

-- 4. Confirmar que RLS está ativo (já está, mas vamos garantir)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.activation_codes ENABLE ROW LEVEL SECURITY;

-- OBSERVAÇÃO IMPORTANTE:
-- Esta migration NÃO desabilita RLS. Apenas restaura os privilégios básicos
-- para que o role 'authenticated' possa executar queries que serão filtradas
-- pelas políticas RLS existentes.
-- 
-- Sem esses GRANTs, mesmo com RLS ativo, o PostgreSQL retorna
-- "permission denied for table users" ANTES de aplicar as políticas.

COMMENT ON TABLE public.users IS 'RLS ativo. Authenticated tem GRANT mas é filtrado por políticas.';
COMMENT ON TABLE public.activation_codes IS 'RLS ativo. Authenticated tem GRANT mas é filtrado por políticas.';