-- ========================================
-- DROP funções existentes
-- ========================================
DROP FUNCTION IF EXISTS public.get_peas_with_relations(uuid);
DROP FUNCTION IF EXISTS public.get_rais_with_relations();
DROP FUNCTION IF EXISTS public.get_deadline_alerts_enriched();

-- ========================================
-- FASE 1: Corrigir get_peas_with_relations
-- ========================================
CREATE FUNCTION public.get_peas_with_relations(p_paee_id uuid DEFAULT NULL)
RETURNS TABLE(
  pea_id uuid,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  school_year integer,
  school_semester text,
  student_id uuid,
  student_name text,
  student_identifier text,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  SELECT email INTO v_user_email
  FROM users
  WHERE id = v_user_id;
  
  v_is_admin := is_system_admin(v_user_email);
  
  RETURN QUERY
  SELECT 
    pea.id as pea_id,
    pea.teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    pd.id as pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    pei.id as pei_id,
    pei.school_year,
    pei.school_semester,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    pea.status,
    pea.created_at,
    pea.updated_at,
    pea.periodicidade_avaliacao,
    pea.prazo_conclusao,
    pea.dias_aviso_antecipado
  FROM peas pea
  INNER JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  INNER JOIN disciplines d ON d.id = pd.discipline_id
  INNER JOIN peis pei ON pei.id = pd.pei_id
  INNER JOIN paees pa ON pa.id = pei.paee_id
  INNER JOIN users student ON student.id = pa.student_id
  INNER JOIN users teacher ON teacher.id = pea.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  WHERE 
    (p_paee_id IS NULL OR pei.paee_id = p_paee_id)
    AND (
      v_is_admin = TRUE
      OR pea.teacher_id = v_user_id
      OR pei.coordinator_id = v_user_id
      OR c.coordenador_id = v_user_id
      OR student.id = v_user_id
      OR student.responsible_id = v_user_id
      OR user_is_group_admin(v_user_id, pa.group_id) = TRUE
    )
  ORDER BY pea.created_at DESC;
END;
$$;

-- ========================================
-- FASE 2: Corrigir get_rais_with_relations
-- ========================================
CREATE FUNCTION public.get_rais_with_relations()
RETURNS TABLE(
  rai_id uuid,
  pea_id uuid,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  school_year integer,
  school_semester text,
  student_id uuid,
  student_name text,
  student_identifier text,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  SELECT email INTO v_user_email
  FROM users
  WHERE id = v_user_id;
  
  v_is_admin := is_system_admin(v_user_email);
  
  RETURN QUERY
  SELECT 
    rai.id as rai_id,
    pea.id as pea_id,
    pea.teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    pd.id as pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    pei.id as pei_id,
    pei.school_year,
    pei.school_semester,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    rai.status,
    rai.created_at,
    rai.updated_at,
    rai.periodicidade_avaliacao,
    rai.prazo_conclusao,
    rai.dias_aviso_antecipado
  FROM rais rai
  INNER JOIN peas pea ON pea.id = rai.pea_id
  INNER JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  INNER JOIN disciplines d ON d.id = pd.discipline_id
  INNER JOIN peis pei ON pei.id = pd.pei_id
  INNER JOIN paees pa ON pa.id = pei.paee_id
  INNER JOIN users student ON student.id = pa.student_id
  INNER JOIN users teacher ON teacher.id = pea.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  WHERE 
    v_is_admin = TRUE
    OR pea.teacher_id = v_user_id
    OR pei.coordinator_id = v_user_id
    OR c.coordenador_id = v_user_id
    OR student.id = v_user_id
    OR student.responsible_id = v_user_id
    OR user_is_group_admin(v_user_id, pa.group_id) = TRUE
  ORDER BY rai.created_at DESC;
END;
$$;

-- ========================================
-- FASE 3: Corrigir get_deadline_alerts_enriched
-- ========================================
CREATE FUNCTION public.get_deadline_alerts_enriched()
RETURNS TABLE(
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  estudante_nome text,
  estudante_identifier text,
  disciplina_nome text,
  curso_nome text,
  periodo text,
  turno text,
  responsavel_id uuid,
  responsavel_nome text,
  coordenador_id uuid,
  criado_em timestamptz,
  atualizado_em timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  SELECT email INTO v_user_email
  FROM users
  WHERE id = v_user_id;
  
  v_is_admin := is_system_admin(v_user_email);
  
  RETURN QUERY
  SELECT 
    da.id,
    da.tipo,
    da.registro_id,
    da.prazo_vencimento,
    da.dias_ate_vencimento,
    da.status,
    CASE
      WHEN da.tipo = 'PEI' THEN (
        SELECT u.name FROM peis pei 
        JOIN paees pa ON pa.id = pei.paee_id 
        JOIN users u ON u.id = pa.student_id 
        WHERE pei.id = da.registro_id
      )
      WHEN da.tipo = 'PEA' THEN (
        SELECT u.name FROM peas pea
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN paees pa ON pa.id = pei.paee_id
        JOIN users u ON u.id = pa.student_id
        WHERE pea.id = da.registro_id
      )
      WHEN da.tipo = 'RAI' THEN (
        SELECT u.name FROM rais rai
        JOIN peas pea ON pea.id = rai.pea_id
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN paees pa ON pa.id = pei.paee_id
        JOIN users u ON u.id = pa.student_id
        WHERE rai.id = da.registro_id
      )
    END as estudante_nome,
    CASE
      WHEN da.tipo = 'PEI' THEN (
        SELECT u.identifier FROM peis pei 
        JOIN paees pa ON pa.id = pei.paee_id 
        JOIN users u ON u.id = pa.student_id 
        WHERE pei.id = da.registro_id
      )
      WHEN da.tipo = 'PEA' THEN (
        SELECT u.identifier FROM peas pea
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN paees pa ON pa.id = pei.paee_id
        JOIN users u ON u.id = pa.student_id
        WHERE pea.id = da.registro_id
      )
      WHEN da.tipo = 'RAI' THEN (
        SELECT u.identifier FROM rais rai
        JOIN peas pea ON pea.id = rai.pea_id
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN paees pa ON pa.id = pei.paee_id
        JOIN users u ON u.id = pa.student_id
        WHERE rai.id = da.registro_id
      )
    END as estudante_identifier,
    CASE
      WHEN da.tipo = 'PEA' THEN (
        SELECT d.name FROM peas pea
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN disciplines d ON d.id = pd.discipline_id
        WHERE pea.id = da.registro_id
      )
      WHEN da.tipo = 'RAI' THEN (
        SELECT d.name FROM rais rai
        JOIN peas pea ON pea.id = rai.pea_id
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN disciplines d ON d.id = pd.discipline_id
        WHERE rai.id = da.registro_id
      )
    END as disciplina_nome,
    CASE
      WHEN da.tipo = 'PEI' THEN (
        SELECT c.name FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.id = da.registro_id
      )
      WHEN da.tipo = 'PEA' THEN (
        SELECT c.name FROM peas pea
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN courses c ON c.id = pei.course_id
        WHERE pea.id = da.registro_id
      )
      WHEN da.tipo = 'RAI' THEN (
        SELECT c.name FROM rais rai
        JOIN peas pea ON pea.id = rai.pea_id
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN courses c ON c.id = pei.course_id
        WHERE rai.id = da.registro_id
      )
    END as curso_nome,
    CASE
      WHEN da.tipo = 'PEI' THEN (
        SELECT CAST(cp.period_number AS text) FROM peis pei
        JOIN course_periods cp ON cp.id = pei.course_period_id
        WHERE pei.id = da.registro_id
      )
    END as periodo,
    CASE
      WHEN da.tipo = 'PEI' THEN (
        SELECT pei.turno FROM peis pei
        WHERE pei.id = da.registro_id
      )
    END as turno,
    da.responsavel_id,
    (SELECT u.name FROM users u WHERE u.id = da.responsavel_id) as responsavel_nome,
    da.coordenador_id,
    da.criado_em,
    da.atualizado_em
  FROM deadline_alerts da
  WHERE 
    v_is_admin = TRUE
    OR da.responsavel_id = v_user_id
    OR da.coordenador_id = v_user_id
    OR (
      da.tipo = 'PEI' AND EXISTS (
        SELECT 1 FROM peis pei
        JOIN paees pa ON pa.id = pei.paee_id
        WHERE pei.id = da.registro_id 
        AND user_is_group_admin(v_user_id, pa.group_id) = TRUE
      )
    )
    OR (
      da.tipo = 'PEA' AND EXISTS (
        SELECT 1 FROM peas pea
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN paees pa ON pa.id = pei.paee_id
        WHERE pea.id = da.registro_id 
        AND user_is_group_admin(v_user_id, pa.group_id) = TRUE
      )
    )
    OR (
      da.tipo = 'RAI' AND EXISTS (
        SELECT 1 FROM rais rai
        JOIN peas pea ON pea.id = rai.pea_id
        JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
        JOIN peis pei ON pei.id = pd.pei_id
        JOIN paees pa ON pa.id = pei.paee_id
        WHERE rai.id = da.registro_id 
        AND user_is_group_admin(v_user_id, pa.group_id) = TRUE
      )
    )
  ORDER BY da.prazo_vencimento ASC;
END;
$$;