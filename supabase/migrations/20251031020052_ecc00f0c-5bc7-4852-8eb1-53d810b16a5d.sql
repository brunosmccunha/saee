-- Adicionar coluna active na tabela course_disciplines
ALTER TABLE course_disciplines 
ADD COLUMN active BOOLEAN NOT NULL DEFAULT true;

-- Criar índice para otimizar queries
CREATE INDEX idx_course_disciplines_active ON course_disciplines(active);

-- Comentário explicativo
COMMENT ON COLUMN course_disciplines.active IS 'Indica se a disciplina está ativa neste período específico. Permite desativar disciplinas mantendo o histórico.';