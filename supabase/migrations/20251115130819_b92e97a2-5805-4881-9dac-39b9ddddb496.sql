-- Remover a view incorreta
DROP VIEW IF EXISTS users_without_auth;

-- Criar view CORRETA que identifica usuários que ainda não trocaram senha
CREATE OR REPLACE VIEW users_pending_activation AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.created_at
FROM users u
WHERE u.force_password_change = true
ORDER BY u.name;

-- Conceder permissões
GRANT SELECT ON users_pending_activation TO authenticated;