-- ========================================
-- Atualizar RPC get_pei_with_peas_and_rais
-- Calcular períodos dinamicamente baseado nas disciplinas
-- ========================================

-- Drop e recriar função
DROP FUNCTION IF EXISTS get_pei_with_peas_and_rais(UUID);

CREATE OR REPLACE FUNCTION get_pei_with_peas_and_rais(p_paee_id UUID)
RETURNS TABLE (
  peis JSONB
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    COALESCE(
      jsonb_agg(
        jsonb_build_object(
          'id', pei.id,
          'status', pei.status,
          'created_at', pei.created_at,
          'updated_at', pei.updated_at,
          'course', jsonb_build_object(
            'id', c.id,
            'name', c.name,
            'coordinator', jsonb_build_object(
              'id', coord.id,
              'name', coord.name,
              'email', coord.email
            )
          ),
          -- Calcular períodos dinamicamente baseado nas disciplinas do PEI
          'periods', (
            SELECT jsonb_agg(DISTINCT jsonb_build_object(
              'period_number', cp.period_number,
              'period_type', cp.period_type
            ) ORDER BY jsonb_build_object(
              'period_number', cp.period_number,
              'period_type', cp.period_type
            ))
            FROM pei_disciplines pd
            JOIN course_disciplines cd ON cd.discipline_id = pd.discipline_id
            JOIN course_periods cp ON cp.id = cd.course_period_id
            WHERE pd.pei_id = pei.id
          ),
          'peas', (
            SELECT COALESCE(jsonb_agg(
              jsonb_build_object(
                'id', pea.id,
                'status', pea.status,
                'created_at', pea.created_at,
                'updated_at', pea.updated_at,
                'prazo_conclusao', pea.prazo_conclusao,
                'discipline', jsonb_build_object(
                  'id', d.id,
                  'name', d.name
                ),
                'teacher', jsonb_build_object(
                  'id', t.id,
                  'name', t.name,
                  'email', t.email
                ),
                'rais', (
                  SELECT COALESCE(jsonb_agg(
                    jsonb_build_object(
                      'id', r.id,
                      'status', r.status,
                      'created_at', r.created_at,
                      'updated_at', r.updated_at
                    ) ORDER BY r.created_at DESC
                  ), '[]'::jsonb)
                  FROM rais r
                  WHERE r.pea_id = pea.id
                )
              ) ORDER BY d.name
            ), '[]'::jsonb)
            FROM peas pea
            JOIN disciplines d ON d.id = pea.discipline_id
            LEFT JOIN users t ON t.id = pea.teacher_id
            WHERE pea.pei_id = pei.id
          )
        ) ORDER BY c.name
      ), 
      '[]'::jsonb
    ) AS peis
  FROM peis pei
  JOIN courses c ON c.id = pei.course_id
  LEFT JOIN users coord ON coord.id = c.coordenador_id
  WHERE pei.paee_id = p_paee_id;
END;
$$;