-- Remover o índice único de code + group_id
DROP INDEX IF EXISTS disciplines_code_group_idx;

-- Remover a coluna code da tabela disciplines
ALTER TABLE disciplines DROP COLUMN IF EXISTS code;