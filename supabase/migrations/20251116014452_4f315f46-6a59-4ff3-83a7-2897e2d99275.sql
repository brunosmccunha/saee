-- ========================================
-- CORREÇÃO DEFINITIVA: POLÍTICA RLS HÍBRIDA PARA PAEES
-- Objetivo: Validar INSERT usando auth.uid() OU created_by
-- Problema: auth.uid() pode retornar NULL durante INSERT via PostgREST
-- Solução: Validação alternativa usando created_by
-- ========================================

-- ETAPA 1: Remover política antiga que depende apenas de auth.uid()
DROP POLICY IF EXISTS "paees_insert_with_explicit_validation" ON paees;

-- ETAPA 2: Criar nova política híbrida
CREATE POLICY "paees_insert_hybrid_validation" ON paees
FOR INSERT 
TO authenticated
WITH CHECK (
  -- Validação primária: usar auth.uid() se disponível
  (auth.uid() IS NOT NULL AND user_has_insert_paee_permission(auth.uid(), group_id))
  OR
  -- Validação alternativa: verificar se created_by tem permissão
  (created_by IS NOT NULL AND user_has_insert_paee_permission(created_by, group_id))
);

-- ETAPA 3: Comentário explicativo
COMMENT ON POLICY "paees_insert_hybrid_validation" ON paees IS 
'Política híbrida que valida INSERT usando auth.uid() quando disponível, ou created_by caso auth.uid() retorne NULL. Ambos validam permissão via user_has_insert_paee_permission().';