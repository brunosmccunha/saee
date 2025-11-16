
-- ========================================
-- CORREÇÃO DEFINITIVA: Problema de referência circular
-- O group_id na política INSERT precisa vir do dado sendo inserido
-- ========================================

-- Remover política problemática
DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

-- Recriar com lógica correta
-- Durante INSERT, group_id em WITH CHECK se refere ao valor sendo inserido
CREATE POLICY paees_insert_with_permission ON paees
FOR INSERT
TO public
WITH CHECK (
  -- Admin global (Administração Geral)
  is_system_admin(auth.uid())
  OR
  -- Admin do grupo sendo inserido (Administradores ou CLAI do grupo)
  user_is_group_admin(auth.uid(), group_id)
);

-- ========================================
-- Explicação do fix:
-- - user_is_group_admin já aceita 'Administradores' ou 'CLAI'
-- - Em WITH CHECK, group_id é o valor sendo inserido (não precisa EXISTS)
-- - Removemos a verificação redundante de CLAI que causava confusão
-- ========================================
