-- ========================================
-- CORREÇÃO: Função notify_paee_created com bypass de RLS
-- Permite INSERT em notifications independente do role
-- ========================================

CREATE OR REPLACE FUNCTION public.notify_paee_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_group_id UUID;
  v_student_name TEXT;
  v_admin_user RECORD;
BEGIN
  -- Desabilitar RLS temporariamente para esta transação
  SET LOCAL row_security = off;
  
  RAISE LOG 'notify_paee_created: Iniciando para PAEE %', NEW.id;
  
  v_group_id := NEW.group_id;
  
  SELECT name INTO v_student_name
  FROM users WHERE id = NEW.student_id;
  
  RAISE LOG 'notify_paee_created: Estudante % no grupo %', v_student_name, v_group_id;
  
  FOR v_admin_user IN
    SELECT DISTINCT up.user_id
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = v_group_id
      AND p.name IN ('Administradores', 'CLAI')
      AND up.user_id != COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::uuid)
  LOOP
    RAISE LOG 'notify_paee_created: Inserindo notificação para user %', v_admin_user.user_id;
    
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_admin_user.user_id,
      'paee_created',
      'Novo PAEE Criado',
      format('Um novo PAEE foi criado para o estudante %s.', v_student_name),
      'paee',
      NEW.id
    );
  END LOOP;
  
  RAISE LOG 'notify_paee_created: Concluído com sucesso';
  
  RETURN NEW;
END;
$$;

-- ========================================
-- Esta modificação permite que a função insira
-- notificações sem ser bloqueada pela política RLS
-- da tabela notifications, já que a função é
-- SECURITY DEFINER e já valida as permissões
-- necessárias através dos perfis do grupo.
-- ========================================