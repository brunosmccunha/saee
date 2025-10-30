-- Adicionar colunas para controle de senha temporária
ALTER TABLE users 
ADD COLUMN IF NOT EXISTS force_password_change BOOLEAN DEFAULT false,
ADD COLUMN IF NOT EXISTS last_password_reset TIMESTAMP WITH TIME ZONE DEFAULT NULL;

-- Atualizar usuários existentes para não forçar troca de senha
UPDATE users SET force_password_change = false WHERE force_password_change IS NULL;