-- ========================================
-- Correção: Restaurar coordenador na RPC get_pei_with_peas_and_rais
-- Data: 2025-11-25
-- ========================================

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
              'name', c.name,
              'coordinator', CASE 
                WHEN c.coordenador_id IS NOT NULL THEN jsonb_build_object(
                  'id', coord.id,
                  'name', coord.name,
                  'email', coord.email
                )
                ELSE NULL 
              END
            ),
            'course_period', CASE 
              WHEN cp.id IS NOT NULL THEN jsonb_build_object(
                'id', cp.id,
                'period_number', cp.period_number,
                'period_type', cp.period_type
              )
              ELSE NULL
            END,
            'calculated_periods', COALESCE(
              (
                SELECT jsonb_agg(DISTINCT jsonb_build_object(
                  'period_number', cper.period_number,
                  'period_type', cper.period_type
                ))
                FROM pei_disciplines pd
                JOIN course_disciplines cd ON pd.discipline_id = cd.discipline_id
                JOIN course_periods cper ON cd.course_period_id = cper.id
                WHERE pd.pei_id = pei.id
              ),
              '[]'::jsonb
            ),
            'peas', COALESCE(
              (
                SELECT jsonb_agg(
                  jsonb_build_object(
                    'id', pea.id,
                    'status', pea.status,
                    'created_at', pea.created_at,
                    'updated_at', pea.updated_at,
                    'discipline', jsonb_build_object(
                      'id', d.id,
                      'name', d.name
                    ),
                    'teacher', jsonb_build_object(
                      'id', t.id,
                      'name', t.name,
                      'email', t.email
                    ),
                    'rais', COALESCE(
                      (
                        SELECT jsonb_agg(
                          jsonb_build_object(
                            'id', rai.id,
                            'status', rai.status,
                            'created_at', rai.created_at,
                            'updated_at', rai.updated_at
                          ) ORDER BY rai.created_at
                        )
                        FROM rais rai
                        WHERE rai.pea_id = pea.id
                      ),
                      '[]'::jsonb
                    )
                  ) ORDER BY d.name
                )
                FROM peas pea
                JOIN pei_disciplines pd ON pea.pei_discipline_id = pd.id
                JOIN disciplines d ON pd.discipline_id = d.id
                LEFT JOIN users t ON pea.teacher_id = t.id
                WHERE pd.pei_id = pei.id
              ),
              '[]'::jsonb
            )
          ) ORDER BY pei.created_at
        )
        FROM peis pei
        JOIN courses c ON pei.course_id = c.id
        LEFT JOIN users coord ON coord.id = c.coordenador_id
        LEFT JOIN course_periods cp ON pei.course_period_id = cp.id
        WHERE pei.paee_id = p_paee_id
      ),
      '[]'::jsonb
    )
  ) INTO result;

  RETURN result;
END;
$$;