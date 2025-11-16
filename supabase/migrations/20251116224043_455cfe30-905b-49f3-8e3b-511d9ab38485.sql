-- ========================================
-- TRIGGER DEFINITIVO: validate_paee_insert
-- Criar trigger BEFORE INSERT para preencher group_id automaticamente
-- ========================================

-- Remover trigger antigo se existir
DROP TRIGGER IF EXISTS trigger_validate_paee_insert ON paees;

-- Criar trigger BEFORE INSERT
CREATE TRIGGER trigger_validate_paee_insert
  BEFORE INSERT ON paees
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_paee_insert();

-- Log de confirmação
DO $$
BEGIN
  RAISE NOTICE '✅ Trigger trigger_validate_paee_insert criado com sucesso';
  RAISE NOTICE '✅ A função validate_paee_insert() será executada ANTES de cada INSERT';
  RAISE NOTICE '✅ O group_id será preenchido automaticamente pelo trigger';
END $$;