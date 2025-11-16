-- ========================================
-- CORREÇÃO DEFINITIVA: Trigger notify_paee_created causando falha no INSERT
-- Problema: trigger tenta inserir em notifications mas RLS bloqueia
-- Solução: usar SECURITY DEFINER com exception handling
-- ========================================

CREATE OR REPLACE FUNCTION public.notify_paee_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_group_id UUID;
  v_student_name TEXT;
  v_admin_user RECORD;
  v_notification_count INT := 0;
BEGIN
  -- Log início
  RAISE LOG 'notify_paee_created: Iniciando para PAEE %', NEW.id;
  
  v_group_id := NEW.group_id;
  
  -- Buscar nome do estudante
  SELECT name INTO v_student_name
  FROM users WHERE id = NEW.student_id;
  
  RAISE LOG 'notify_paee_created: Estudante % no grupo %', v_student_name, v_group_id;
  
  -- Buscar admins e CLAI do grupo (excluindo o criador)
  FOR v_admin_user IN
    SELECT DISTINCT up.user_id
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = v_group_id
      AND p.name IN ('Administradores', 'CLAI')
      AND up.user_id != COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::uuid)
  LOOP
    BEGIN
      -- Inserir notificação (SECURITY DEFINER bypassa RLS)
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        v_admin_user.user_id,
        'paee_created',
        'Novo PAEE Criado',
        format('Um novo PAEE foi criado para o estudante %s.', COALESCE(v_student_name, 'sem nome')),
        'paee',
        NEW.id
      );
      
      v_notification_count := v_notification_count + 1;
      
    EXCEPTION
      WHEN OTHERS THEN
        -- Log do erro mas não falha o INSERT do PAEE
        RAISE WARNING 'notify_paee_created: Erro ao criar notificação para user %: %', 
          v_admin_user.user_id, SQLERRM;
    END;
  END LOOP;
  
  RAISE LOG 'notify_paee_created: Criadas % notificações com sucesso', v_notification_count;
  
  RETURN NEW;
  
EXCEPTION
  WHEN OTHERS THEN
    -- Mesmo se tudo falhar, não bloquear o INSERT do PAEE
    RAISE WARNING 'notify_paee_created: Erro geral ao criar notificações: %', SQLERRM;
    RETURN NEW;
END;
$$;

-- ========================================
-- EXPLICAÇÃO:
-- 1. SECURITY DEFINER faz a função executar com privilégios do owner (postgres)
-- 2. Isso bypassa automaticamente as políticas RLS de notifications
-- 3. Exception handling garante que erros nas notificações não bloqueiam o PAEE
-- 4. Logs detalhados para debug
-- ========================================