-- Trigger para deletar notificações quando PEA é deletado
CREATE OR REPLACE FUNCTION delete_pea_notifications()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM notifications
  WHERE document_type = 'pea'
    AND document_id = OLD.id;
  
  RAISE NOTICE 'Notificações do PEA % deletadas', OLD.id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Remover trigger antigo se existir
DROP TRIGGER IF EXISTS trigger_delete_pea_notifications ON peas;

-- Criar trigger para deletar notificações ao remover PEA
CREATE TRIGGER trigger_delete_pea_notifications
  BEFORE DELETE ON peas
  FOR EACH ROW
  EXECUTE FUNCTION delete_pea_notifications();