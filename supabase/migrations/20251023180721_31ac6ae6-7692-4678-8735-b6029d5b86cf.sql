-- 1. Adicionar campo turno à tabela user_disciplines
ALTER TABLE user_disciplines ADD COLUMN IF NOT EXISTS turno TEXT;

-- 2. Remover duplicatas de course_disciplines
-- (manter apenas um registro por disciplina-período)
DELETE FROM course_disciplines 
WHERE ctid NOT IN (
  SELECT MIN(ctid) 
  FROM course_disciplines 
  GROUP BY discipline_id, course_period_id
);

-- 3. Remover a coluna turno de course_disciplines
ALTER TABLE course_disciplines DROP COLUMN IF EXISTS turno;

-- 4. Criar índice para melhor performance
CREATE INDEX IF NOT EXISTS idx_user_disciplines_turno 
ON user_disciplines(discipline_id, turno);