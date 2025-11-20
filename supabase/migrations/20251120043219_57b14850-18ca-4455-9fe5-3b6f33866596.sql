-- =========================================
-- CORREÇÃO COMPLETA: Permissões de PEI/PEA/RAI para Docentes
-- =========================================

-- 1. Atualizar user_can_view_pei para incluir docentes de disciplinas do curso
CREATE OR REPLACE FUNCTION public.user_can_view_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
  v_paee_group_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ BYPASS: Administração Geral tem acesso total
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pei.paee_id = pa.id
    WHERE pei.id = pei_uuid 
    AND pa.student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é responsável do estudante
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pei.paee_id = pa.id
    JOIN users u ON pa.student_id = u.id
    WHERE pei.id = pei_uuid 
    AND u.responsible_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE associado ao PEI
  SELECT pa.group_id INTO v_paee_group_id
  FROM peis pei
  JOIN paees pa ON pei.paee_id = pa.id
  WHERE pei.id = pei_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verificar se é administrador do grupo do PAEE
  IF EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = v_user_id 
    AND p.group_id = v_paee_group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é coordenador do curso do PEI
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON pei.course_id = c.id
    WHERE pei.id = pei_uuid
    AND c.coordenador_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- ✅ NOVO: Verificar se é docente de disciplina do curso (mesmo sem PEA ainda)
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pei.paee_id = pa.id
    JOIN users student ON pa.student_id = student.id
    JOIN user_bonds ub ON student.id = ub.user_id
    JOIN course_disciplines cd ON cd.course_period_id = pei.course_period_id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE pei.id = pei_uuid
    AND ub.active = true
    AND ud.user_id = v_user_id
    AND ud.active = true
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é docente de alguma disciplina do PEI (PEAs já existentes)
  IF EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pd.pei_id = pei_uuid
    AND pea.teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

-- 2. Dropar e recriar get_peis_with_relations com função centralizada
DROP FUNCTION IF EXISTS public.get_peis_with_relations(uuid);

CREATE FUNCTION public.get_peis_with_relations(p_paee_id uuid DEFAULT NULL)
RETURNS TABLE (
  id uuid,
  paee_id uuid,
  course_id uuid,
  course_period_id uuid,
  school_year integer,
  school_semester text,
  turno text,
  coordinator_id uuid,
  status text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  bond_id uuid,
  course_name text,
  student_id uuid,
  student_name text,
  student_identifier text,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  needs_adaptation boolean,
  pea_id uuid,
  pea_status text,
  pea_teacher_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    p.id,
    p.paee_id,
    p.course_id,
    p.course_period_id,
    p.school_year,
    p.school_semester,
    p.turno,
    p.coordinator_id,
    p.status,
    p.created_at,
    p.updated_at,
    p.bond_id,
    c.name as course_name,
    pa.student_id,
    u.name as student_name,
    u.identifier as student_identifier,
    pd.id as pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    pd.needs_adaptation,
    pea.id as pea_id,
    pea.status as pea_status,
    pea.teacher_id as pea_teacher_id
  FROM peis p
  LEFT JOIN courses c ON c.id = p.course_id
  LEFT JOIN paees pa ON pa.id = p.paee_id
  LEFT JOIN users u ON u.id = pa.student_id
  LEFT JOIN pei_disciplines pd ON pd.pei_id = p.id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN peas pea ON pea.pei_discipline_id = pd.id
  WHERE (p_paee_id IS NULL OR p.paee_id = p_paee_id)
    AND user_can_view_pei(p.id); -- ✅ Usar função centralizada
END;
$function$;

-- 3. Criar funções de permissão para PEA e RAI (se não existirem)
CREATE OR REPLACE FUNCTION public.user_can_view_pea(pea_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Administração Geral
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Verificar se pode ver o PEI do PEA
  IF EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pea.pei_discipline_id = pd.id
    WHERE pea.id = pea_uuid
    AND user_can_view_pei(pd.pei_id)
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é o docente do PEA
  IF EXISTS (
    SELECT 1 FROM peas
    WHERE id = pea_uuid
    AND teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

CREATE OR REPLACE FUNCTION public.user_can_view_rai(rai_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Administração Geral
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Verificar se pode ver o PEA do RAI
  IF EXISTS (
    SELECT 1 FROM rais r
    WHERE r.id = rai_uuid
    AND user_can_view_pea(r.pea_id)
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é o docente (via PEA)
  IF EXISTS (
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    WHERE r.id = rai_uuid
    AND pea.teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

-- 4. Dropar e recriar get_peas_with_relations com função centralizada
DROP FUNCTION IF EXISTS public.get_peas_with_relations();

CREATE FUNCTION public.get_peas_with_relations()
RETURNS TABLE (
  id uuid,
  pei_discipline_id uuid,
  teacher_id uuid,
  status text,
  created_at timestamp with time zone,
  pei_id uuid,
  paee_id uuid,
  turno text,
  school_semester text,
  school_year integer,
  course_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  student_id uuid,
  student_name text,
  student_identifier text,
  discipline_id uuid,
  discipline_name text,
  teacher_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    pea.id,
    pea.pei_discipline_id,
    pea.teacher_id,
    pea.status,
    pea.created_at,
    pei.id as pei_id,
    pei.paee_id,
    pei.turno,
    pei.school_semester,
    pei.school_year,
    pei.course_id,
    c.name as course_name,
    cp.period_number,
    cp.period_type,
    pa.student_id,
    u.name as student_name,
    u.identifier as student_identifier,
    d.id as discipline_id,
    d.name as discipline_name,
    t.name as teacher_name
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN users t ON t.id = pea.teacher_id
  WHERE user_can_view_pea(pea.id); -- ✅ Usar função centralizada
END;
$function$;

-- 5. Dropar e recriar get_rais_with_relations com função centralizada
DROP FUNCTION IF EXISTS public.get_rais_with_relations();

CREATE FUNCTION public.get_rais_with_relations()
RETURNS TABLE (
  id uuid,
  pea_id uuid,
  created_at timestamp with time zone,
  status text,
  pei_id uuid,
  paee_id uuid,
  turno text,
  school_semester text,
  school_year integer,
  course_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  student_id uuid,
  student_name text,
  student_identifier text,
  discipline_id uuid,
  discipline_name text,
  teacher_id uuid,
  teacher_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  RETURN QUERY
  SELECT 
    r.id,
    r.pea_id,
    r.created_at,
    r.status,
    pei.id as pei_id,
    pei.paee_id,
    pei.turno,
    pei.school_semester,
    pei.school_year,
    pei.course_id,
    c.name as course_name,
    cp.period_number,
    cp.period_type,
    pa.student_id,
    u.name as student_name,
    u.identifier as student_identifier,
    d.id as discipline_id,
    d.name as discipline_name,
    pea.teacher_id,
    t.name as teacher_name
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN users t ON t.id = pea.teacher_id
  WHERE user_can_view_rai(r.id); -- ✅ Usar função centralizada
END;
$function$;