-- Corrigir função user_can_view_paee_module para verificar coordenador do CURSO
CREATE OR REPLACE FUNCTION public.user_can_view_paee_module(
  p_user_email text, 
  p_paee_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_has_access boolean := false;
  v_group_id uuid;
BEGIN
  -- Buscar user_id
  SELECT id INTO v_user_id
  FROM users
  WHERE email = p_user_email;
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- 1. Admin do sistema
  IF is_system_admin(p_user_email) THEN
    RETURN true;
  END IF;
  
  -- 2. Professor com user_disciplines ativa (leciona disciplina do PEI)
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pa.id = p_paee_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 3. Coordenador do CURSO (CORRIGIDO: JOIN com courses.coordenador_id)
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN courses c ON c.id = pei.course_id
    WHERE pa.id = p_paee_id
      AND c.coordenador_id = v_user_id
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 4. Estudante ou responsável
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN users student ON student.id = pa.student_id
    WHERE pa.id = p_paee_id
      AND (student.id = v_user_id OR student.responsible_id = v_user_id)
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 5. CLAI ou admin do grupo
  SELECT pa.group_id INTO v_group_id
  FROM paees pa
  WHERE pa.id = p_paee_id;
  
  IF v_group_id IS NOT NULL THEN
    SELECT (
      user_has_profile_in_group(p_user_email, v_group_id, 'CLAI') OR
      is_group_admin(p_user_email, v_group_id)
    ) INTO v_has_access;
  END IF;
  
  RETURN COALESCE(v_has_access, false);
END;
$$;

-- Criar função RPC para buscar professores de uma disciplina
CREATE OR REPLACE FUNCTION public.get_discipline_teachers(p_discipline_id UUID)
RETURNS TABLE (
  id UUID,
  user_id UUID,
  discipline_id UUID,
  role TEXT,
  user_name TEXT,
  user_identifier TEXT,
  user_email TEXT
)
LANGUAGE SQL
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    ud.id,
    ud.user_id,
    ud.discipline_id,
    ud.role,
    u.name as user_name,
    u.identifier as user_identifier,
    u.email as user_email
  FROM user_disciplines ud
  JOIN users u ON u.id = ud.user_id
  WHERE ud.discipline_id = p_discipline_id
    AND ud.active = true
  ORDER BY u.name;
$$;