-- Adicionar coluna active nas tabelas user_disciplines
ALTER TABLE public.user_disciplines 
ADD COLUMN IF NOT EXISTS active boolean NOT NULL DEFAULT true;