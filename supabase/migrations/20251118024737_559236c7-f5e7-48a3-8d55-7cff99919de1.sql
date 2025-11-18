
-- =============================================
-- FIX DEFINITIVO: Remover política ALL recursiva
-- A política user_bonds_modify_policy usa can_view_user_bond
-- que causa recursão infinita
-- =============================================

-- Remover política problemática
DROP POLICY IF EXISTS "user_bonds_modify_policy" ON user_bonds;

-- Criar política INSERT separada e simples
CREATE POLICY "user_bonds_insert_policy" ON user_bonds
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
);

-- Criar política UPDATE separada e simples
CREATE POLICY "user_bonds_update_policy" ON user_bonds
FOR UPDATE
USING (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
);

-- Criar política DELETE separada e simples
CREATE POLICY "user_bonds_delete_policy" ON user_bonds
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR (user_id = auth.uid())
);

COMMENT ON POLICY "user_bonds_insert_policy" ON user_bonds IS 
'[FIX] Permite inserir próprios bonds ou admin.';

COMMENT ON POLICY "user_bonds_update_policy" ON user_bonds IS 
'[FIX] Permite atualizar próprios bonds ou admin.';

COMMENT ON POLICY "user_bonds_delete_policy" ON user_bonds IS 
'[FIX] Permite deletar próprios bonds ou admin.';
