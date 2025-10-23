-- Remove registros órfãos de user_disciplines sem discipline_id
DELETE FROM user_disciplines 
WHERE discipline_id IS NULL;

-- Adicionar constraint para prevenir futuros registros órfãos
ALTER TABLE user_disciplines 
ALTER COLUMN discipline_id SET NOT NULL;