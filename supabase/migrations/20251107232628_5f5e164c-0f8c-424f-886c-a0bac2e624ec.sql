-- Corrigir trigger delete_paee_notifications removendo cast incorreto para ::text

-- Dropar função antiga (CASCADE remove o trigger junto)
DROP FUNCTION IF EXISTS delete_paee_notifications() CASCADE;

-- Recriar função SEM cast para text
CREATE OR REPLACE FUNCTION delete_paee_notifications()
RETURNS TRIGGER AS $$
BEGIN
  -- Deletar notificações relacionadas ao PAEE (UUID = UUID, sem ::text)
  DELETE FROM notifications 
  WHERE document_type = 'paee' 
    AND document_id = OLD.id;
  
  RAISE NOTICE 'Notificações do PAEE % deletadas', OLD.id;
  
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recriar trigger
CREATE TRIGGER trigger_delete_paee_notifications
  BEFORE DELETE ON paees
  FOR EACH ROW
  EXECUTE FUNCTION delete_paee_notifications();