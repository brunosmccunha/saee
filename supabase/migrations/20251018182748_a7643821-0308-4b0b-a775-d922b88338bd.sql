-- Criar função para verificar se usuário é administrador global
CREATE OR REPLACE FUNCTION public.is_global_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name = 'Administradores'
  )
$$;

-- Atualizar políticas RLS para cursos
DROP POLICY IF EXISTS "Usuários podem ver cursos do seu grupo" ON public.courses;
DROP POLICY IF EXISTS "Admins podem inserir cursos no seu grupo" ON public.courses;
DROP POLICY IF EXISTS "Admins podem inserir cursos" ON public.courses;
DROP POLICY IF EXISTS "Admins podem atualizar cursos do seu grupo" ON public.courses;
DROP POLICY IF EXISTS "Admins podem atualizar cursos" ON public.courses;
DROP POLICY IF EXISTS "Admins podem deletar cursos do seu grupo" ON public.courses;
DROP POLICY IF EXISTS "Admins podem deletar cursos" ON public.courses;

CREATE POLICY "Usuários podem ver cursos do seu grupo"
ON public.courses
FOR SELECT
USING (
  group_id IS NULL 
  OR group_id = public.get_user_group_id((auth.jwt() ->> 'email'::text))
  OR public.is_global_admin((auth.jwt() ->> 'email'::text))
);

CREATE POLICY "Admins podem inserir cursos"
ON public.courses
FOR INSERT
WITH CHECK (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

CREATE POLICY "Admins podem atualizar cursos"
ON public.courses
FOR UPDATE
USING (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

CREATE POLICY "Admins podem deletar cursos"
ON public.courses
FOR DELETE
USING (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

-- Atualizar políticas RLS para disciplinas
DROP POLICY IF EXISTS "Usuários podem ver disciplinas do seu grupo" ON public.disciplines;
DROP POLICY IF EXISTS "Admins podem inserir disciplinas no seu grupo" ON public.disciplines;
DROP POLICY IF EXISTS "Admins podem inserir disciplinas" ON public.disciplines;
DROP POLICY IF EXISTS "Admins podem atualizar disciplinas do seu grupo" ON public.disciplines;
DROP POLICY IF EXISTS "Admins podem atualizar disciplinas" ON public.disciplines;
DROP POLICY IF EXISTS "Admins podem deletar disciplinas do seu grupo" ON public.disciplines;
DROP POLICY IF EXISTS "Admins podem deletar disciplinas" ON public.disciplines;

CREATE POLICY "Usuários podem ver disciplinas do seu grupo"
ON public.disciplines
FOR SELECT
USING (
  group_id IS NULL 
  OR group_id = public.get_user_group_id((auth.jwt() ->> 'email'::text))
  OR public.is_global_admin((auth.jwt() ->> 'email'::text))
);

CREATE POLICY "Admins podem inserir disciplinas"
ON public.disciplines
FOR INSERT
WITH CHECK (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

CREATE POLICY "Admins podem atualizar disciplinas"
ON public.disciplines
FOR UPDATE
USING (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

CREATE POLICY "Admins podem deletar disciplinas"
ON public.disciplines
FOR DELETE
USING (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

-- Atualizar políticas RLS para user_disciplines
DROP POLICY IF EXISTS "Usuários podem ver relacionamentos do seu grupo" ON public.user_disciplines;
DROP POLICY IF EXISTS "Admins podem inserir relacionamentos no seu grupo" ON public.user_disciplines;
DROP POLICY IF EXISTS "Admins podem inserir relacionamentos" ON public.user_disciplines;
DROP POLICY IF EXISTS "Admins podem atualizar relacionamentos do seu grupo" ON public.user_disciplines;
DROP POLICY IF EXISTS "Admins podem atualizar relacionamentos" ON public.user_disciplines;
DROP POLICY IF EXISTS "Admins podem deletar relacionamentos do seu grupo" ON public.user_disciplines;
DROP POLICY IF EXISTS "Admins podem deletar relacionamentos" ON public.user_disciplines;

CREATE POLICY "Usuários podem ver relacionamentos do seu grupo"
ON public.user_disciplines
FOR SELECT
USING (
  group_id IS NULL 
  OR group_id = public.get_user_group_id((auth.jwt() ->> 'email'::text))
  OR user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR public.is_global_admin((auth.jwt() ->> 'email'::text))
);

CREATE POLICY "Admins podem inserir relacionamentos"
ON public.user_disciplines
FOR INSERT
WITH CHECK (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

CREATE POLICY "Admins podem atualizar relacionamentos"
ON public.user_disciplines
FOR UPDATE
USING (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

CREATE POLICY "Admins podem deletar relacionamentos"
ON public.user_disciplines
FOR DELETE
USING (
  public.is_global_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL OR public.is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);