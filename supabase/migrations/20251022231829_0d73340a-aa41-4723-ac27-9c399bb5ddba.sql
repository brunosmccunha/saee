-- Adicionar coluna turno na tabela peis
ALTER TABLE public.peis 
ADD COLUMN turno text;

COMMENT ON COLUMN public.peis.turno IS 'Turno específico do PEI (Matutino, Vespertino, Noturno, Integral)';