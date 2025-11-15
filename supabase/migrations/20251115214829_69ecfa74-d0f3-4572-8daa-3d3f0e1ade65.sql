-- Dropar função com tipo incorreto
DROP FUNCTION IF EXISTS get_rais_with_relations();

-- Recriar função com tipo correto para prazo_conclusao
CREATE OR REPLACE FUNCTION get_rais_with_relations()
RETURNS TABLE (
  rai_id uuid,
  rai_status text,
  rai_created_at timestamptz,
  rai_updated_at timestamptz,
  pea_id uuid,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  pei_id uuid,
  school_year integer,
  school_semester text,
  student_id uuid,
  student_name text,
  student_identifier text,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id as rai_id,
    r.status as rai_status,
    r.created_at as rai_created_at,
    r.updated_at as rai_updated_at,
    r.pea_id,
    pea.pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    pea.teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    pei.id as pei_id,
    pei.school_year,
    pei.school_semester,
    paee.student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    r.periodicidade_avaliacao,
    r.prazo_conclusao,
    r.dias_aviso_antecipado
  FROM rais r
  LEFT JOIN peas pea ON r.pea_id = pea.id
  LEFT JOIN pei_disciplines pei_disc ON pea.pei_discipline_id = pei_disc.id
  LEFT JOIN disciplines d ON pei_disc.discipline_id = d.id
  LEFT JOIN users teacher ON pea.teacher_id = teacher.id
  LEFT JOIN peis pei ON pei_disc.pei_id = pei.id
  LEFT JOIN paees paee ON pei.paee_id = paee.id
  LEFT JOIN users student ON paee.student_id = student.id
  ORDER BY r.created_at DESC;
END;
$$;