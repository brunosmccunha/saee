-- Trigger para deletar notificações quando PAEE é deletado
CREATE OR REPLACE FUNCTION delete_paee_notifications()
RETURNS TRIGGER AS $$
BEGIN
  -- Deletar notificações relacionadas ao PAEE deletado
  DELETE FROM notifications 
  WHERE document_type = 'paee' 
    AND document_id = OLD.id::text;
  
  RAISE NOTICE 'Notificações do PAEE % deletadas', OLD.id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Criar trigger BEFORE DELETE
DROP TRIGGER IF EXISTS trigger_delete_paee_notifications ON paees;
CREATE TRIGGER trigger_delete_paee_notifications
  BEFORE DELETE ON paees
  FOR EACH ROW
  EXECUTE FUNCTION delete_paee_notifications();

COMMENT ON FUNCTION delete_paee_notifications() IS 'Deleta notificações de autorização quando um PAEE é excluído';