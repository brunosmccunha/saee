-- FASE 1: Corrigir trigger notify_authorization_required para limpar notificações automaticamente

-- Dropar função antiga (CASCADE remove o trigger junto)
DROP FUNCTION IF EXISTS notify_authorization_required() CASCADE;

-- Recriar função com lógica de limpeza automática
CREATE OR REPLACE FUNCTION notify_authorization_required()
RETURNS TRIGGER AS $$
DECLARE
  v_student_id UUID;
  v_responsible_id UUID;
  v_student_name TEXT;
BEGIN
  -- ✅ NOVO: Se mudou para authorized/denied, DELETAR notificações antigas
  IF NEW.authorization_status IN ('authorized', 'denied') 
     AND OLD.authorization_status IS DISTINCT FROM NEW.authorization_status THEN
    
    DELETE FROM notifications 
    WHERE document_type = 'paee' 
      AND document_id = NEW.id
      AND type = 'authorization_required';
    
    RAISE NOTICE 'Notificações de autorização deletadas para PAEE %', NEW.id;
    RETURN NEW; -- Sair sem criar novas notificações
  END IF;
  
  -- Código existente: criar notificações quando pending ou reauth_required
  IF (NEW.authorization_status = 'pending' OR NEW.requires_reauthorization = true) 
     AND (OLD.authorization_status IS DISTINCT FROM NEW.authorization_status 
          OR OLD.requires_reauthorization IS DISTINCT FROM NEW.requires_reauthorization) THEN
    
    -- Buscar dados do estudante
    SELECT u.id, u.name, u.responsible_id 
    INTO v_student_id, v_student_name, v_responsible_id
    FROM users u
    WHERE u.id = NEW.student_id;
    
    -- Notificar o estudante
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_student_id,
      'authorization_required',
      'Autorização Necessária',
      'Você precisa autorizar o acesso ao seu PAEE. Clique aqui para revisar e autorizar.',
      'paee',
      NEW.id
    );
    
    -- Notificar o responsável (se existir)
    IF v_responsible_id IS NOT NULL THEN
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        v_responsible_id,
        'authorization_required',
        'Autorização Necessária',
        'Você precisa autorizar o acesso ao PAEE de ' || v_student_name || '. Clique aqui para revisar e autorizar.',
        'paee',
        NEW.id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Recriar trigger
CREATE TRIGGER trigger_notify_authorization_required
  AFTER UPDATE ON paees
  FOR EACH ROW
  EXECUTE FUNCTION notify_authorization_required();