-- Remover a constraint duplicada (manter apenas peis_course_period_id_fkey)
ALTER TABLE peis 
DROP CONSTRAINT IF EXISTS fk_peis_course_period;

-- Verificar se a constraint principal existe
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint 
    WHERE conname = 'peis_course_period_id_fkey'
  ) THEN
    -- Recriar se não existir
    ALTER TABLE peis 
    ADD CONSTRAINT peis_course_period_id_fkey 
    FOREIGN KEY (course_period_id) 
    REFERENCES course_periods(id);
  END IF;
END $$;