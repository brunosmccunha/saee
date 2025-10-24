-- Adicionar coluna course_id à tabela user_bonds
ALTER TABLE public.user_bonds
ADD COLUMN course_id uuid REFERENCES public.courses(id);

-- Migrar dados existentes: copiar course_id de course_period para course_id direto
UPDATE public.user_bonds ub
SET course_id = cp.course_id
FROM public.course_periods cp
WHERE ub.course_period_id = cp.id
AND ub.type = 'Estudante';

-- Tornar course_id obrigatório para vínculos de estudante
-- (não podemos fazer NOT NULL global porque outros tipos de vínculo não têm curso)

-- Remover as colunas que não são mais necessárias
ALTER TABLE public.user_bonds
DROP COLUMN course_period_id,
DROP COLUMN school_year;

-- Criar índice para melhor performance
CREATE INDEX idx_user_bonds_course ON public.user_bonds(course_id) WHERE type = 'Estudante';

-- Criar constraint única para evitar matrículas duplicadas no mesmo curso
CREATE UNIQUE INDEX idx_user_bonds_unique_student 
ON public.user_bonds(user_id, course_id, identifier) 
WHERE type = 'Estudante' AND active = true;