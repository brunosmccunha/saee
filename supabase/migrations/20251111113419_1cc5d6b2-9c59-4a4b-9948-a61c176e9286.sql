-- Atualizar função user_can_view_pei_module para incluir responsáveis
CREATE OR REPLACE FUNCTION public.user_can_view_pei_module(p_user_email text, p_pei_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_paee_group_id UUID;
BEGIN
  -- Admin sempre pode ver
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar ID do usuário
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- 🆕 Verificar se é RESPONSÁVEL do estudante
  IF EXISTS (
    SELECT 1
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN student_responsibles sr ON sr.student_id = pa.student_id
    WHERE pei.id = p_pei_id
      AND sr.responsible_id = v_user_id
      AND sr.active = true
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é coordenador do PEI
  IF EXISTS (
    SELECT 1 FROM peis WHERE id = p_pei_id AND coordinator_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é docente de alguma disciplina do PEI
  IF EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = p_pei_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = p_pei_id AND pa.student_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é admin do grupo do PAEE
  SELECT pa.group_id INTO v_paee_group_id
  FROM peis p
  JOIN paees pa ON pa.id = p.paee_id
  WHERE p.id = p_pei_id;
  
  IF v_paee_group_id IS NOT NULL AND is_group_admin(p_user_email, v_paee_group_id) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$function$;

-- Atualizar função user_can_view_pea_module para incluir responsáveis
CREATE OR REPLACE FUNCTION public.user_can_view_pea_module(p_user_email text, p_pea_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_paee_group_id UUID;
BEGIN
  -- Admin sempre pode ver
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar ID do usuário
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- 🆕 Verificar se é RESPONSÁVEL do estudante
  IF EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN student_responsibles sr ON sr.student_id = pa.student_id
    WHERE pea.id = p_pea_id
      AND sr.responsible_id = v_user_id
      AND sr.active = true
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é o professor do PEA
  IF EXISTS (
    SELECT 1 FROM peas WHERE id = p_pea_id AND teacher_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é coordenador do PEI
  IF EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE pea.id = p_pea_id AND pei.coordinator_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pea.id = p_pea_id AND pa.student_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é admin do grupo do PAEE
  SELECT pa.group_id INTO v_paee_group_id
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE pea.id = p_pea_id;
  
  IF v_paee_group_id IS NOT NULL AND is_group_admin(p_user_email, v_paee_group_id) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$function$;

-- Atualizar função user_can_view_rai_module para incluir responsáveis
CREATE OR REPLACE FUNCTION public.user_can_view_rai_module(p_user_email text, p_rai_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_paee_group_id UUID;
BEGIN
  -- Admin sempre pode ver
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar ID do usuário
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- 🆕 Verificar se é RESPONSÁVEL do estudante
  IF EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN student_responsibles sr ON sr.student_id = pa.student_id
    WHERE r.id = p_rai_id
      AND sr.responsible_id = v_user_id
      AND sr.active = true
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é o professor do PEA (docente do RAI)
  IF EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    WHERE r.id = p_rai_id AND pea.teacher_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é coordenador do PEI
  IF EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE r.id = p_rai_id AND pei.coordinator_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE r.id = p_rai_id AND pa.student_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Verificar se é admin do grupo do PAEE
  SELECT pa.group_id INTO v_paee_group_id
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE r.id = p_rai_id;
  
  IF v_paee_group_id IS NOT NULL AND is_group_admin(p_user_email, v_paee_group_id) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$function$;