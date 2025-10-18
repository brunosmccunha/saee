-- Corrigir política de INSERT para cursos
DROP POLICY IF EXISTS "Admins podem inserir cursos" ON public.courses;

CREATE POLICY "Admins podem inserir cursos"
ON public.courses
FOR INSERT
WITH CHECK (
  -- Administradores globais podem inserir em qualquer grupo
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR
  -- Cursos sem grupo podem ser inseridos por qualquer um autenticado
  group_id IS NULL
  OR
  -- Admins do grupo específico podem inserir
  public.is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);