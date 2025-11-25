-- Fix: Correct function signature - drop all versions first
DROP FUNCTION IF EXISTS get_pei_with_peas_and_rais(uuid);
DROP FUNCTION IF EXISTS get_pei_with_peas_and_rais(uuid, text);

CREATE OR REPLACE FUNCTION get_pei_with_peas_and_rais(p_paee_id uuid, user_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'peis', COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
            'id', pei.id,
            'paee_id', pei.paee_id,
            'course_id', pei.course_id,
            'school_year', pei.school_year,
            'school_semester', pei.school_semester,
            'turno', pei.turno,
            'status', pei.status,
            'created_at', pei.created_at,
            'updated_at', pei.updated_at,
            'course', jsonb_build_object(
              'id', c.id,
              'name', c.name
            ),
            'course_period', CASE 
              WHEN cp.id IS NOT NULL THEN jsonb_build_object(
                'id', cp.id,
                'period_number', cp.period_number,
                'period_type', cp.period_type
              )
              ELSE NULL
            END,
            'calculated_periods', (
              SELECT COALESCE(
                jsonb_agg(DISTINCT jsonb_build_object(
                  'period_number', cp2.period_number,
                  'period_type', cp2.period_type
                ) ORDER BY jsonb_build_object(
                  'period_number', cp2.period_number,
                  'period_type', cp2.period_type
                )),
                '[]'::jsonb
              )
              FROM pei_disciplines peid
              JOIN course_disciplines cd ON cd.discipline_id = peid.discipline_id
              JOIN course_periods cp2 ON cp2.id = cd.course_period_id AND cp2.course_id = pei.course_id
              WHERE peid.pei_id = pei.id
            ),
            'peas', COALESCE(
              (
                SELECT jsonb_agg(
                  jsonb_build_object(
                    'id', pea.id,
                    'pei_discipline_id', pea.pei_discipline_id,
                    'teacher_id', pea.teacher_id,
                    'status', pea.status,
                    'created_at', pea.created_at,
                    'updated_at', pea.updated_at,
                    'discipline', jsonb_build_object(
                      'id', d.id,
                      'name', d.name
                    ),
                    'teacher', jsonb_build_object(
                      'id', u.id,
                      'name', u.name,
                      'email', u.email
                    ),
                    'rais', COALESCE(
                      (
                        SELECT jsonb_agg(
                          jsonb_build_object(
                            'id', r.id,
                            'pea_id', r.pea_id,
                            'status', r.status,
                            'created_at', r.created_at,
                            'updated_at', r.updated_at
                          ) ORDER BY r.created_at DESC
                        )
                        FROM rais r
                        WHERE r.pea_id = pea.id
                      ),
                      '[]'::jsonb
                    )
                  ) ORDER BY d.name
                )
                FROM peas pea
                JOIN pei_disciplines peid ON pea.pei_discipline_id = peid.id
                JOIN disciplines d ON peid.discipline_id = d.id
                JOIN users u ON pea.teacher_id = u.id
                WHERE peid.pei_id = pei.id
              ),
              '[]'::jsonb
            )
          ) ORDER BY pei.created_at
        )
        FROM peis pei
        JOIN courses c ON pei.course_id = c.id
        LEFT JOIN course_periods cp ON pei.course_period_id = cp.id
        WHERE pei.paee_id = p_paee_id
      ),
      '[]'::jsonb
    )
  ) INTO result;

  RETURN result;
END;
$$;

GRANT EXECUTE ON FUNCTION get_pei_with_peas_and_rais(uuid, text) TO authenticated;