-- ========================================
-- CRIAR TRIGGER DIRETAMENTE (Correção DEFINITIVA)
-- ========================================

-- Remover trigger se já existir
DROP TRIGGER IF EXISTS validate_paee_insert_trigger ON public.paees;

-- Criar trigger BEFORE INSERT
CREATE TRIGGER validate_paee_insert_trigger
  BEFORE INSERT ON public.paees
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_paee_insert();

-- Comentário
COMMENT ON TRIGGER validate_paee_insert_trigger ON public.paees IS 
'Trigger que valida permissões e define created_by automaticamente antes de INSERT. Usa auth.jwt() ->> email ao invés de auth.uid().';