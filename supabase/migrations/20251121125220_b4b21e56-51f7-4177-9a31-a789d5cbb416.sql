-- ========================================
-- MIGRATION: Criar RPC segura para obter user_id do usuário atual
-- ========================================

-- Função para obter o user_id do usuário autenticado atual
-- Usa auth.uid() diretamente, não precisa consultar users
CREATE OR REPLACE FUNCTION public.get_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT auth.uid();
$$;

COMMENT ON FUNCTION public.get_current_user_id IS 'Retorna o UUID do usuário autenticado atual via auth.uid()';

-- Função alternativa que retorna dados básicos do usuário atual
CREATE OR REPLACE FUNCTION public.get_current_user_basic()
RETURNS TABLE (
  id uuid,
  email text,
  name text,
  type text
)
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT u.id, u.email, u.name, u.type
  FROM users u
  WHERE u.id = auth.uid();
$$;

COMMENT ON FUNCTION public.get_current_user_basic IS 'Retorna dados básicos do usuário autenticado atual via auth.uid() + RLS';