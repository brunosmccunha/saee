-- FASE 1: Dropar funções e policies dependentes com CASCADE
DROP FUNCTION IF EXISTS public.can_view_pea(uuid, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.can_view_rai(uuid, uuid) CASCADE;

-- Recriar can_view_pea com verificação de admin de grupo
CREATE OR REPLACE FUNCTION public.can_view_pea(p_pea_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    is_system_admin((SELECT email FROM users WHERE id = p_user_id))
    OR
    EXISTS (SELECT 1 FROM peas WHERE id = p_pea_id AND teacher_id = p_user_id)
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE p.id = p_pea_id AND c.coordenador_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = p_pea_id 
        AND pa.student_id IN (
          SELECT student_id FROM get_user_minor_students(p_user_id)
        )
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = p_pea_id 
        AND user_is_group_admin(p_user_id, pa.group_id) = TRUE
    );
$function$;

-- Recriar can_view_rai com verificação de admin de grupo
CREATE OR REPLACE FUNCTION public.can_view_rai(p_rai_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT 
    is_system_admin((SELECT email FROM users WHERE id = p_user_id))
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      WHERE r.id = p_rai_id AND p.teacher_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE r.id = p_rai_id AND c.coordenador_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE r.id = p_rai_id 
        AND pa.student_id IN (SELECT student_id FROM get_user_minor_students(p_user_id))
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE r.id = p_rai_id 
        AND user_is_group_admin(p_user_id, pa.group_id) = TRUE
    );
$function$;

-- Recriar RLS policies para PEAs
CREATE POLICY "pea_select_authorized" ON peas
FOR SELECT USING (can_view_pea(id, auth.uid()));

CREATE POLICY "pea_insert_authorized" ON peas
FOR INSERT WITH CHECK (can_view_pea(id, auth.uid()));

CREATE POLICY "pea_update_authorized" ON peas
FOR UPDATE USING (can_view_pea(id, auth.uid()));

CREATE POLICY "pea_delete_authorized" ON peas
FOR DELETE USING (can_view_pea(id, auth.uid()));

-- Recriar RLS policies para RAIs
CREATE POLICY "rai_select_authorized" ON rais
FOR SELECT USING (can_view_rai(id, auth.uid()));

CREATE POLICY "rai_insert_authorized" ON rais
FOR INSERT WITH CHECK (can_view_rai(id, auth.uid()));

CREATE POLICY "rai_update_authorized" ON rais
FOR UPDATE USING (can_view_rai(id, auth.uid()));

CREATE POLICY "rai_delete_authorized" ON rais
FOR DELETE USING (can_view_rai(id, auth.uid()));

-- FASE 2: Criar get_peas_with_relations para performance otimizada
CREATE OR REPLACE FUNCTION public.get_peas_with_relations(p_paee_id uuid DEFAULT NULL)
RETURNS TABLE(
  id uuid,
  pei_discipline_id uuid,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  status text,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer,
  created_at timestamptz,
  updated_at timestamptz,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  pei_status text,
  school_year integer,
  school_semester text,
  turno text,
  course_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  paee_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  v_is_admin := is_system_admin(get_current_user_email());
  
  RETURN QUERY
  SELECT 
    pea.id,
    pea.pei_discipline_id,
    pea.teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    pea.status,
    pea.periodicidade_avaliacao,
    pea.prazo_conclusao,
    pea.dias_aviso_antecipado,
    pea.created_at,
    pea.updated_at,
    pd.discipline_id,
    d.name as discipline_name,
    pei.id as pei_id,
    pei.status as pei_status,
    pei.school_year,
    pei.school_semester,
    pei.turno,
    pei.course_id,
    c.name as course_name,
    cp.period_number,
    cp.period_type,
    pei.paee_id,
    pa.student_id,
    student.name as student_name,
    student.identifier as student_identifier
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users student ON student.id = pa.student_id
  LEFT JOIN users teacher ON teacher.id = pea.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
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
$function$;

-- FASE 2: Criar get_rais_with_relations para performance otimizada
CREATE OR REPLACE FUNCTION public.get_rais_with_relations(p_paee_id uuid DEFAULT NULL)
RETURNS TABLE(
  id uuid,
  pea_id uuid,
  status text,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer,
  created_at timestamptz,
  updated_at timestamptz,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  pei_status text,
  school_year integer,
  school_semester text,
  turno text,
  course_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  paee_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  v_is_admin := is_system_admin(get_current_user_email());
  
  RETURN QUERY
  SELECT 
    rai.id,
    rai.pea_id,
    rai.status,
    rai.periodicidade_avaliacao,
    rai.prazo_conclusao,
    rai.dias_aviso_antecipado,
    rai.created_at,
    rai.updated_at,
    pea.teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    pd.discipline_id,
    d.name as discipline_name,
    pei.id as pei_id,
    pei.status as pei_status,
    pei.school_year,
    pei.school_semester,
    pei.turno,
    pei.course_id,
    c.name as course_name,
    cp.period_number,
    cp.period_type,
    pei.paee_id,
    pa.student_id,
    student.name as student_name,
    student.identifier as student_identifier
  FROM rais rai
  JOIN peas pea ON pea.id = rai.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users student ON student.id = pa.student_id
  LEFT JOIN users teacher ON teacher.id = pea.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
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
  ORDER BY rai.created_at DESC;
END;
$function$;