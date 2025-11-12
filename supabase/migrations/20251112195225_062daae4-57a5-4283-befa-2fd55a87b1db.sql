-- ========================================
-- CORREÇÃO DEFINITIVA: Fim do Loop Infinito
-- Problema: auth.jwt() retornando NULL nas políticas RLS
-- Solução: Usar auth.uid() diretamente
-- ========================================

-- Etapa 1: Criar função auxiliar segura (sem recursão)
CREATE OR REPLACE FUNCTION get_current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
  SELECT email FROM users WHERE id = auth.uid()
$$;

-- Etapa 2: Corrigir política RLS da tabela users
-- Dropar política antiga que usa auth.jwt()
DROP POLICY IF EXISTS "anon_can_select_own_user_for_login" ON users;

-- Criar nova política usando auth.uid() diretamente
CREATE POLICY "users_can_view_own_data"
ON users FOR SELECT
TO authenticated
USING (
  -- Permitir que usuários vejam seus próprios dados
  id = auth.uid()
  OR
  -- Ou que administradores vejam todos
  is_system_admin(email)
);

-- Etapa 3: Adicionar políticas faltantes para INSERT/UPDATE
CREATE POLICY "users_insert_admin_only"
ON users FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = auth.uid()
    AND is_system_admin(u.email)
  )
);

CREATE POLICY "users_update_admin_only"
ON users FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = auth.uid()
    AND is_system_admin(u.email)
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = auth.uid()
    AND is_system_admin(u.email)
  )
);

-- Garantir permissões
GRANT EXECUTE ON FUNCTION get_current_user_email() TO authenticated;