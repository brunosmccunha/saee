-- Adicionar coluna course_id na tabela peis
ALTER TABLE peis 
ADD COLUMN course_id UUID REFERENCES courses(id);

-- Preencher course_id baseado no course_period_id existente
UPDATE peis 
SET course_id = (
  SELECT course_id 
  FROM course_periods 
  WHERE course_periods.id = peis.course_period_id
);

-- Tornar course_id NOT NULL após preencher os dados
ALTER TABLE peis 
ALTER COLUMN course_id SET NOT NULL;

-- Tornar course_period_id opcional (permitir NULL)
ALTER TABLE peis 
ALTER COLUMN course_period_id DROP NOT NULL;

-- Adicionar constraint de unicidade: um PEI por PAEE por curso por ano letivo
ALTER TABLE peis 
ADD CONSTRAINT unique_pei_per_course_year 
UNIQUE (paee_id, course_id, school_year);