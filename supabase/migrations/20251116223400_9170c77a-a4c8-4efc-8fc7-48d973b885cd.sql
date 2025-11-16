-- ========================================
-- CORREÇÃO DEFINITIVA PAEE - PARTE 1 FALTANTE: CRIAR TRIGGER
-- Problema: Trigger não foi criado, então validate_paee_insert() nunca executa
-- Solução: Criar trigger BEFORE INSERT que chama validate_paee_insert()
-- ========================================

-- 1. Remover trigger antigo se existir
DROP TRIGGER IF EXISTS trigger_validate_paee_insert ON paees;

-- 2. Criar trigger BEFORE INSERT
CREATE TRIGGER trigger_validate_paee_insert
  BEFORE INSERT ON paees
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_paee_insert();

-- 3. Log de confirmação
DO $$
BEGIN
  RAISE NOTICE '✅ Trigger trigger_validate_paee_insert criado com sucesso na tabela paees';
  RAISE NOTICE '✅ A função validate_paee_insert() agora será executada ANTES de cada INSERT';
  RAISE NOTICE '✅ O group_id será preenchido automaticamente pelo trigger';
END $$;