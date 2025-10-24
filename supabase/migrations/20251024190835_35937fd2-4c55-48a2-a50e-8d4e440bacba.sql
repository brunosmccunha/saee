-- Adicionar foreign key entre peis e course_periods
ALTER TABLE public.peis
ADD CONSTRAINT peis_course_period_id_fkey
FOREIGN KEY (course_period_id)
REFERENCES public.course_periods(id)
ON DELETE SET NULL;