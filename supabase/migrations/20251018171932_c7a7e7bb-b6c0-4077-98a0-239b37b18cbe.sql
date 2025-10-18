-- Adicionar campo turno à tabela course_semesters

ALTER TABLE public.course_semesters 
  ADD COLUMN turno text CHECK (turno IN ('Matutino', 'Vespertino', 'Noturno', 'Integral'));