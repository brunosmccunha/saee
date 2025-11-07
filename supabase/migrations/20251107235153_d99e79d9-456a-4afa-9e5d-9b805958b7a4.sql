-- CORREÇÃO 1: Modificar trigger para deletar TODAS as notificações do PAEE
CREATE OR REPLACE FUNCTION notify_authorization_required()
RETURNS TRIGGER AS $$
DECLARE
  v_student_id UUID;
  v_responsible_id UUID;
  v_student_name TEXT;
BEGIN
  -- ✅ Deletar TODAS as notificações quando PAEE for autorizado/negado
  IF NEW.authorization_status IN ('authorized', 'denied') 
     AND OLD.authorization_status IS DISTINCT FROM NEW.authorization_status THEN
    
    DELETE FROM notifications 
    WHERE document_type = 'paee' 
      AND document_id = NEW.id;
    
    RAISE NOTICE 'Todas as notificações deletadas para PAEE %', NEW.id;
    RETURN NEW;
  END IF;
  
  -- Criar notificações quando status é pending ou requer reautorização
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

-- CORREÇÃO 4: Limpar notificações duplicadas existentes de PAEEs já autorizados/negados
DELETE FROM notifications
WHERE document_type = 'paee'
  AND document_id IN (
    SELECT id FROM paees 
    WHERE authorization_status IN ('authorized', 'denied')
  );