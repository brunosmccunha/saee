-- Adicionar coluna default_role à tabela users
ALTER TABLE users 
ADD COLUMN default_role text DEFAULT 'titular' CHECK (default_role IN ('titular', 'substituto'));

-- Atualizar todos os docentes existentes para 'titular'
UPDATE users 
SET default_role = 'titular' 
WHERE type = 'Docente';

-- Comentário explicativo
COMMENT ON COLUMN users.default_role IS 'Papel padrão do docente: titular ou substituto. Usado ao criar vínculos com disciplinas.';