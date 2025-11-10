-- Corrigir user_can_view_pei_module para verificar coordenador do CURSO
CREATE OR REPLACE FUNCTION public.user_can_view_pei_module(
  p_user_email text, 
  p_pei_id uuid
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
  
  -- 1. Verificar se é admin do sistema
  IF is_system_admin(p_user_email) THEN
    RETURN true;
  END IF;
  
  -- 2. Verificar se tem user_disciplines ativa para este PEI
  SELECT EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = p_pei_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 3. Verificar se é coordenador do CURSO (CORRIGIDO)
  SELECT EXISTS (
    SELECT 1
    FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = p_pei_id
      AND c.coordenador_id = v_user_id
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 4. Verificar se tem perfil CLAI ou é admin do grupo
  SELECT pa.group_id INTO v_group_id
  FROM peis pei
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE pei.id = p_pei_id;
  
  IF v_group_id IS NOT NULL THEN
    SELECT (
      user_has_profile_in_group(p_user_email, v_group_id, 'CLAI') OR
      is_group_admin(p_user_email, v_group_id)
    ) INTO v_has_access;
  END IF;
  
  RETURN COALESCE(v_has_access, false);
END;
$$;