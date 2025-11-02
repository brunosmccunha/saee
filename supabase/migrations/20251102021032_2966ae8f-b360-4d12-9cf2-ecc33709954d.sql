-- Remover coluna password_hash da tabela users
-- Esta migração remove a duplicação de senhas, usando apenas Supabase Auth

ALTER TABLE users DROP COLUMN IF EXISTS password_hash;

-- Adicionar comentário explicativo
COMMENT ON TABLE users IS 'Tabela de usuários. Senhas são gerenciadas exclusivamente pelo Supabase Auth (auth.users).';