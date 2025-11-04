-- Criar função otimizada para buscar PEIs com todas as relações em 1 query
CREATE OR REPLACE FUNCTION get_peis_with_relations(p_paee_id UUID DEFAULT NULL)
RETURNS TABLE (
  pei_id UUID,
  paee_id UUID,
  course_id UUID,
  course_period_id UUID,
  school_year INTEGER,
  school_semester TEXT,
  turno TEXT,
  coordinator_id UUID,
  status TEXT,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  created_by UUID,
  bond_id UUID,
  course_name TEXT,
  student_id UUID,
  student_name TEXT,
  student_identifier TEXT,
  disciplines JSONB
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    p.id as pei_id,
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
    p.created_by,
    p.bond_id,
    c.name as course_name,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    COALESCE(
      jsonb_agg(
        DISTINCT jsonb_build_object(
          'id', pd.id,
          'pei_id', pd.pei_id,
          'discipline_id', pd.discipline_id,
          'needs_adaptation', pd.needs_adaptation,
          'justification', pd.justification,
          'discipline', jsonb_build_object(
            'id', d.id,
            'name', d.name
          ),
          'pea', CASE 
            WHEN pea.id IS NOT NULL THEN jsonb_build_object(
              'id', pea.id,
              'pei_discipline_id', pea.pei_discipline_id,
              'status', pea.status,
              'teacher_id', pea.teacher_id
            )
            ELSE NULL
          END
        )
      ) FILTER (WHERE pd.id IS NOT NULL),
      '[]'::jsonb
    ) as disciplines
  FROM peis p
  LEFT JOIN courses c ON c.id = p.course_id
  LEFT JOIN paees pa ON pa.id = p.paee_id
  LEFT JOIN users student ON student.id = pa.student_id
  LEFT JOIN pei_disciplines pd ON pd.pei_id = p.id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN peas pea ON pea.pei_discipline_id = pd.id
  WHERE (p_paee_id IS NULL OR p.paee_id = p_paee_id)
  GROUP BY p.id, c.id, c.name, student.id, student.name, student.identifier
  ORDER BY p.created_at DESC;
END;
$$;