-- Remove a constraint antiga que não inclui o turno
ALTER TABLE user_disciplines 
DROP CONSTRAINT IF EXISTS user_disciplines_user_id_discipline_id_role_key;

-- Cria nova constraint incluindo o turno
-- Isso permite que o mesmo docente seja adicionado na mesma disciplina em turnos diferentes
ALTER TABLE user_disciplines 
ADD CONSTRAINT user_disciplines_user_id_discipline_id_role_turno_key 
UNIQUE (user_id, discipline_id, role, turno);