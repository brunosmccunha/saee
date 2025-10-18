-- Simplificar política de INSERT para permitir usuários autenticados
-- que tenham qualquer perfil criarem cursos
DROP POLICY IF EXISTS "Admins podem inserir cursos" ON public.courses;

CREATE POLICY "Usuários autenticados podem inserir cursos"
ON public.courses
FOR INSERT
WITH CHECK (
  -- Qualquer usuário autenticado pode inserir cursos
  auth.uid() IS NOT NULL
);