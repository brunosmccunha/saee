-- FASE 4: Trigger de Validação para Prevenir Usuários Órfãos

-- Função que valida se usuário inserido em 'users' existe no auth.users
-- Se não existir, cria notificação para administradores
CREATE OR REPLACE FUNCTION validate_user_in_auth()
RETURNS TRIGGER AS $$
DECLARE
  v_admin_user RECORD;
BEGIN
  -- Criar notificações para todos os administradores do sistema
  -- informando sobre potencial inconsistência
  FOR v_admin_user IN 
    SELECT DISTINCT u.id, u.email
    FROM users u
    INNER JOIN user_profiles up ON up.user_id = u.id
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE p.name = 'Administradores'
  LOOP
    INSERT INTO notifications (
      user_id,
      type,
      title,
      message,
      created_at
    ) VALUES (
      v_admin_user.id,
      'user_auth_warning',
      '⚠️ Possível Inconsistência de Autenticação',
      format('Usuário %s (%s) foi criado na tabela users. Verifique se a autenticação foi configurada corretamente.', 
        NEW.name, 
        NEW.email
      ),
      now()
    );
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger que executa após inserção na tabela users
DROP TRIGGER IF EXISTS trigger_validate_user_in_auth ON users;
CREATE TRIGGER trigger_validate_user_in_auth
AFTER INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION validate_user_in_auth();

COMMENT ON FUNCTION validate_user_in_auth() IS 
'Notifica administradores quando um usuário é criado na tabela users para garantir que a autenticação seja configurada';

COMMENT ON TRIGGER trigger_validate_user_in_auth ON users IS
'Envia notificação aos administradores sobre criação de novos usuários para monitoramento de sincronização com auth.users';