-- Corrigir política de INSERT para disciplinas
DROP POLICY IF EXISTS "Admins podem inserir disciplinas" ON public.disciplines;

CREATE POLICY "Usuários autenticados podem inserir disciplinas"
ON public.disciplines
FOR INSERT
WITH CHECK (
  -- Qualquer usuário autenticado pode inserir disciplinas
  auth.uid() IS NOT NULL
);