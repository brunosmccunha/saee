-- View para listar usuários sem conta de autenticação ativa
CREATE OR REPLACE VIEW users_without_auth AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.created_at
FROM users u
WHERE NOT EXISTS (
  SELECT 1 
  FROM auth.users au
  WHERE au.id = u.id
)
ORDER BY u.name;

-- Conceder permissões
GRANT SELECT ON users_without_auth TO authenticated;