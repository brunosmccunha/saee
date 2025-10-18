-- Parte 1: Limpar dados existentes
DELETE FROM course_disciplines;
DELETE FROM course_semesters;
DELETE FROM course_years;
DELETE FROM courses;

-- Limpar relacionamentos órfãos
DELETE FROM user_profiles 
WHERE profile_id NOT IN (SELECT id FROM profiles);

-- Parte 2: Reorganizar estrutura de grupos
UPDATE groups 
SET name = 'Administrador Global'
WHERE id = 'b43f1108-8c26-42bd-a093-13b24fa4449e';

-- Garantir perfil "Administradores" no grupo global
UPDATE profiles 
SET name = 'Administradores'
WHERE group_id = 'b43f1108-8c26-42bd-a093-13b24fa4449e'
  AND name IN ('Geral', 'Administrador');

-- Vincular Bruno ao perfil Administradores do grupo global
INSERT INTO user_profiles (user_id, profile_id)
SELECT 
  '74f356e1-2adb-4811-9e6a-e549a89c8b9e'::uuid,
  p.id
FROM profiles p
WHERE p.name = 'Administradores' 
  AND p.group_id = 'b43f1108-8c26-42bd-a093-13b24fa4449e'
ON CONFLICT (user_id, profile_id) DO NOTHING;

-- Parte 3: Criar função is_system_admin
CREATE OR REPLACE FUNCTION public.is_system_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name = 'Administradores'
      AND g.name = 'Administrador Global'
  )
$$;

-- Parte 4: Atualizar políticas RLS
DROP POLICY IF EXISTS "Usuários podem ver cursos do seu grupo" ON courses;
CREATE POLICY "Usuários podem ver cursos do seu grupo"
ON courses FOR SELECT
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR group_id IS NULL
  OR group_id = get_user_group_id((auth.jwt() ->> 'email'::text))
);

DROP POLICY IF EXISTS "Admins podem atualizar cursos" ON courses;
CREATE POLICY "Admins podem atualizar cursos"
ON courses FOR UPDATE
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NOT NULL AND is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

DROP POLICY IF EXISTS "Admins podem deletar cursos" ON courses;
CREATE POLICY "Admins podem deletar cursos"
ON courses FOR DELETE
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NOT NULL AND is_group_admin((auth.jwt() ->> 'email'::text), group_id))
);

DROP POLICY IF EXISTS "Usuários autenticados podem inserir cursos" ON courses;
CREATE POLICY "Usuários autenticados podem inserir cursos"
ON courses FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NOT NULL AND is_group_admin((auth.jwt() ->> 'email'::text), group_id))
  OR (group_id = get_user_group_id((auth.jwt() ->> 'email'::text)))
);