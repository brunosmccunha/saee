-- Criar função para verificar se usuário é coordenador do curso
CREATE OR REPLACE FUNCTION user_is_course_coordinator(
  p_user_email text,
  p_course_id uuid
) RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email;
  IF v_user_id IS NULL THEN RETURN false; END IF;
  
  RETURN EXISTS (
    SELECT 1 FROM courses
    WHERE id = p_course_id AND coordenador_id = v_user_id
  );
END;
$$;

-- Atualizar política SELECT de courses para incluir coordenadores
DROP POLICY IF EXISTS "Usuários podem ver cursos do seu grupo" ON courses;

CREATE POLICY "Usuários podem ver cursos do seu grupo"
ON courses FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR (group_id IS NULL)
  OR (group_id = get_user_group_id((auth.jwt() ->> 'email'::text)))
  OR user_is_course_coordinator((auth.jwt() ->> 'email'::text), id)
);