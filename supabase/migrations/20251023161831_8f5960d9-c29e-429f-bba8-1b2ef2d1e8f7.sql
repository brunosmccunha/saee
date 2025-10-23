-- Adicionar coluna turno à tabela course_disciplines
ALTER TABLE course_disciplines 
ADD COLUMN turno text;

-- Criar índice para melhorar performance em queries
CREATE INDEX idx_course_disciplines_turno ON course_disciplines(turno);

-- Adicionar comentário explicativo
COMMENT ON COLUMN course_disciplines.turno IS 'Turno específico ao qual a disciplina está vinculada (ex: Matutino, Vespertino, Noturno)';