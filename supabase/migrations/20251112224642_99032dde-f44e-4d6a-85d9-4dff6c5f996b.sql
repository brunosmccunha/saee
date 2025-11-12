-- ========================================
-- CORREÇÃO: Recursão Infinita em Políticas RLS de permissions
-- Remove políticas problemáticas e cria políticas seguras
-- ========================================

-- 1. Remover políticas RLS problemáticas de permissions
DROP POLICY IF EXISTS "permissions_select_policy" ON permissions;
DROP POLICY IF EXISTS "permissions_modify_policy" ON permissions;

-- 2. Criar políticas RLS seguras sem recursão
-- Apenas system admins podem visualizar permissions
CREATE POLICY "permissions_select_policy" ON permissions 
FOR SELECT
USING (is_system_admin(get_current_user_email()));

-- Apenas system admins podem modificar permissions (INSERT, UPDATE, DELETE)
CREATE POLICY "permissions_modify_policy" ON permissions 
FOR ALL
USING (is_system_admin(get_current_user_email()));

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Resolve erro 500 ao fazer login
-- ✅ Elimina recursão infinita em user_profiles/profiles
-- ✅ Apenas admins da "Administração Geral" podem gerenciar permissions
-- ========================================