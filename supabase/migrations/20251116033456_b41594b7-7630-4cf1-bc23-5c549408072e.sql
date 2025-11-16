-- Passo 1: Atualizar registros NULL existentes com um admin do sistema
UPDATE paees 
SET created_by = (
  SELECT id FROM users WHERE email = 'admin@sistema.com' LIMIT 1
)
WHERE created_by IS NULL;

-- Passo 2: Tornar a coluna created_by NOT NULL
ALTER TABLE paees 
ALTER COLUMN created_by SET NOT NULL;

COMMENT ON COLUMN paees.created_by IS 'ID do usuário que criou o PAEE. NOT NULL garante que sempre temos um criador válido para validação RLS.';