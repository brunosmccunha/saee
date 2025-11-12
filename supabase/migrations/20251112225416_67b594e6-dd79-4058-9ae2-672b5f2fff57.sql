-- ========================================
-- CORREÇÃO: Eliminar Erro 406 em groups
-- Cria função SECURITY DEFINER e recria políticas RLS para groups
-- ========================================

-- 1. Criar função auxiliar: user_can_view_group
-- Verifica se usuário pode ver um grupo SEM causar recursão
CREATE OR REPLACE FUNCTION user_can_view_group(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- System admin pode ver tudo
  SELECT 
    is_system_admin(get_current_user_email())
    OR
    -- Ou pertence ao grupo
    user_belongs_to_group(_user_id, _group_id);
$$;

-- 2. Remover TODAS as políticas antigas de groups
DROP POLICY IF EXISTS "groups_view_own_or_admin" ON groups;
DROP POLICY IF EXISTS "groups_insert_global_admin" ON groups;
DROP POLICY IF EXISTS "groups_update_admin" ON groups;
DROP POLICY IF EXISTS "groups_delete_global_admin" ON groups;
DROP POLICY IF EXISTS "groups_select_policy" ON groups;
DROP POLICY IF EXISTS "groups_modify_policy" ON groups;
DROP POLICY IF EXISTS "groups_delete_protected_policy" ON groups;

-- 3. Criar novas políticas sem recursão

-- SELECT: Ver grupos que o usuário pertence ou ser admin global
CREATE POLICY "groups_select_policy" ON groups
FOR SELECT
USING (
  user_can_view_group(auth.uid(), id)
);

-- INSERT/UPDATE: Apenas system admins
CREATE POLICY "groups_modify_policy" ON groups
FOR ALL
USING (
  is_system_admin(get_current_user_email())
)
WITH CHECK (
  is_system_admin(get_current_user_email())
);

-- DELETE: Apenas system admins e proteger grupos is_protected
CREATE POLICY "groups_delete_protected_policy" ON groups
FOR DELETE
USING (
  is_system_admin(get_current_user_email())
  AND NOT is_protected
);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Elimina erro 406 ao consultar groups
-- ✅ groupName será carregado corretamente
-- ✅ Lista de grupos funcionará em /grupos-permissao
-- ✅ Mantém proteção contra exclusão de grupos protegidos
-- ========================================