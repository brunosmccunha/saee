-- Rollback: Restaurar get_pei_with_peas_and_rais para versão funcional
DROP FUNCTION IF EXISTS public.get_pei_with_peas_and_rais(uuid);

CREATE OR REPLACE FUNCTION public.get_pei_with_peas_and_rais(p_paee_id uuid)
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
      jsonb_agg(
        jsonb_build_object(
          'id', pei.id,
          'status', pei.status,
          'created_at', pei.created_at,
          'updated_at', pei.updated_at,
          'course_period_id', pei.course_period_id,
          'course', jsonb_build_object(
            'id', c.id,
            'name', c.name,
            'nivel', c.nivel,
            'formacao', c.formacao,
            'coordenador_id', c.coordenador_id,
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
          'peas', COALESCE(
            (
              SELECT jsonb_agg(
                jsonb_build_object(
                  'id', pea.id,
                  'status', pea.status,
                  'created_at', pea.created_at,
                  'updated_at', pea.updated_at,
                  'teacher_id', pea.teacher_id,
                  'teacher', CASE 
                    WHEN pea.teacher_id IS NOT NULL THEN jsonb_build_object(
                      'id', t.id,
                      'name', t.name,
                      'email', t.email
                    )
                    ELSE NULL 
                  END,
                  'discipline', CASE 
                    WHEN d.id IS NOT NULL THEN jsonb_build_object(
                      'id', d.id,
                      'name', d.name
                    )
                    ELSE NULL 
                  END,
                  'rais', COALESCE(
                    (
                      SELECT jsonb_agg(
                        jsonb_build_object(
                          'id', r.id,
                          'status', r.status,
                          'created_at', r.created_at
                        )
                      )
                      FROM rais r
                      WHERE r.pea_id = pea.id
                    ),
                    '[]'::jsonb
                  )
                )
              )
              FROM peas pea
              LEFT JOIN pei_disciplines peid ON peid.id = pea.pei_discipline_id
              LEFT JOIN disciplines d ON d.id = peid.discipline_id
              LEFT JOIN users t ON t.id = pea.teacher_id
              WHERE peid.pei_id = pei.id
            ),
            '[]'::jsonb
          )
        )
      ),
      '[]'::jsonb
    )
  ) INTO result
  FROM peis pei
  LEFT JOIN paees pa ON pa.id = pei.paee_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN users coord ON coord.id = c.coordenador_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  WHERE pei.paee_id = p_paee_id;

  RETURN result;
END;
$$;