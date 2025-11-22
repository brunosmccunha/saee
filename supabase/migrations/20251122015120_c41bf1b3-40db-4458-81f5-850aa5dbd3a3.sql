-- Corrigir get_demands_enriched e get_user_deadline_alerts com joins corretos via paees.student_id

DROP FUNCTION IF EXISTS get_demands_enriched(text);

CREATE OR REPLACE FUNCTION get_demands_enriched(user_email text)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  status text,
  priority text,
  created_at timestamptz,
  updated_at timestamptz,
  due_date timestamptz,
  completed_at timestamptz,
  created_by uuid,
  assigned_to uuid,
  paee_id uuid,
  pei_id uuid,
  group_id uuid,
  creator_name text,
  creator_email text,
  assigned_name text,
  assigned_email text,
  student_name text,
  student_identifier text,
  course_name text,
  group_name text
)
LANGUAGE plpgsql
STABLE
SECURITY INVOKER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.title,
    d.description,
    d.status::text,
    d.priority::text,
    d.created_at,
    d.updated_at,
    d.due_date,
    d.completed_at,
    d.created_by,
    d.assigned_to,
    d.paee_id,
    d.pei_id,
    d.group_id,
    u_created.name AS creator_name,
    u_created.email AS creator_email,
    u_assigned.name AS assigned_name,
    u_assigned.email AS assigned_email,
    COALESCE(paee_student.name, pei_student.name) AS student_name,
    COALESCE(paee_student.identifier, pei_student.identifier) AS student_identifier,
    COALESCE(paee_course.name, pei_course.name) AS course_name,
    g.name AS group_name
  FROM demands d
  LEFT JOIN users u_created ON u_created.id = d.created_by
  LEFT JOIN users u_assigned ON u_assigned.id = d.assigned_to
  LEFT JOIN paees ON paees.id = d.paee_id
  LEFT JOIN users paee_student ON paee_student.id = paees.student_id
  LEFT JOIN user_bonds paee_bond ON paee_bond.user_id = paees.student_id AND paee_bond.active = true
  LEFT JOIN courses paee_course ON paee_course.id = paee_bond.course_id
  LEFT JOIN peis ON peis.id = d.pei_id
  LEFT JOIN paees pei_paee ON pei_paee.id = peis.paee_id
  LEFT JOIN users pei_student ON pei_student.id = pei_paee.student_id
  LEFT JOIN user_bonds pei_bond ON pei_bond.user_id = pei_paee.student_id AND pei_bond.active = true
  LEFT JOIN courses pei_course ON pei_course.id = pei_bond.course_id
  LEFT JOIN groups g ON g.id = d.group_id
  WHERE user_can_view_demand(d.id, user_email)
  ORDER BY d.created_at DESC;
END;
$$;

DROP FUNCTION IF EXISTS get_user_deadline_alerts();

CREATE FUNCTION public.get_user_deadline_alerts()
RETURNS TABLE(
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  estudante_id uuid,
  estudante_nome text,
  estudante_identifier text,
  curso_id uuid,
  curso_nome text,
  coordenador_id uuid,
  responsavel_id uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  RETURN QUERY
  SELECT 
    da.id,
    da.tipo,
    da.registro_id,
    da.prazo_vencimento,
    da.dias_ate_vencimento,
    da.status,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT pa.student_id FROM peis p JOIN paees pa ON pa.id = p.paee_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT pa.student_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pa.student_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE r.id = da.registro_id)
    END as estudante_id,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u.name FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE r.id = da.registro_id)
    END as estudante_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u.identifier FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u.identifier FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u.identifier FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE r.id = da.registro_id)
    END as estudante_identifier,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT ub.course_id FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id WHERE p.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'PEA' THEN (SELECT ub.course_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id WHERE pe.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'RAI' THEN (SELECT ub.course_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id WHERE r.id = da.registro_id AND ub.active = true LIMIT 1)
    END as curso_id,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT c.name FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id JOIN courses c ON c.id = ub.course_id WHERE p.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'PEA' THEN (SELECT c.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id JOIN courses c ON c.id = ub.course_id WHERE pe.id = da.registro_id AND ub.active = true LIMIT 1)
      WHEN da.tipo = 'RAI' THEN (SELECT c.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN user_bonds ub ON ub.user_id = pa.student_id JOIN courses c ON c.id = ub.course_id WHERE r.id = da.registro_id AND ub.active = true LIMIT 1)
    END as curso_nome,
    da.coordenador_id,
    da.responsavel_id
  FROM deadline_alerts da
  WHERE 
    (da.responsavel_id = v_user_id OR da.coordenador_id = v_user_id)
    AND da.status != 'concluido'
  ORDER BY da.dias_ate_vencimento ASC, da.prazo_vencimento ASC;
END;
$$;