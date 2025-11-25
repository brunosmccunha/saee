-- Adiciona dados do teacher na função get_pei_with_peas_and_rais
CREATE OR REPLACE FUNCTION public.get_pei_with_peas_and_rais(p_paee_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_result jsonb;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Not authenticated';
  END IF;

  SELECT jsonb_build_object('peis', COALESCE(jsonb_agg(pei_data), '[]'::jsonb))
  INTO v_result
  FROM (
    SELECT jsonb_build_object(
      'id', p.id,
      'paee_id', p.paee_id,
      'course_id', p.course_id,
      'course_period_id', p.course_period_id,
      'status', p.status,
      'created_at', p.created_at,
      'updated_at', p.updated_at,
      'course', jsonb_build_object(
        'id', c.id,
        'name', c.name,
        'nivel', c.nivel,
        'formacao', c.formacao,
        'coordenador_id', c.coordenador_id
      ),
      'course_period', jsonb_build_object(
        'id', cp.id,
        'period_number', cp.period_number,
        'period_type', cp.period_type
      ),
      'peas', COALESCE((
        SELECT jsonb_agg(pea_data)
        FROM (
          SELECT jsonb_build_object(
            'id', pea.id,
            'pei_id', pd.pei_id,
            'pei_discipline_id', pea.pei_discipline_id,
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
            'discipline', jsonb_build_object(
              'id', d.id,
              'name', d.name,
              'description', d.description
            ),
            'rais', COALESCE((
              SELECT jsonb_agg(jsonb_build_object(
                'id', r.id,
                'pea_id', r.pea_id,
                'status', r.status,
                'created_at', r.created_at,
                'updated_at', r.updated_at
              ))
              FROM rais r
              WHERE r.pea_id = pea.id
            ), '[]'::jsonb)
          ) as pea_data
          FROM peas pea
          LEFT JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
          LEFT JOIN disciplines d ON d.id = pd.discipline_id
          LEFT JOIN users t ON t.id = pea.teacher_id
          WHERE pd.pei_id = p.id
        ) peas_subquery
      ), '[]'::jsonb)
    ) as pei_data
    FROM peis p
    LEFT JOIN courses c ON c.id = p.course_id
    LEFT JOIN course_periods cp ON cp.id = p.course_period_id
    LEFT JOIN paees pa ON pa.id = p.paee_id
    WHERE p.paee_id = p_paee_id
    AND (
      is_admin_by_any_method(v_user_id)
      OR c.coordenador_id = v_user_id
      OR EXISTS (
        SELECT 1 FROM user_disciplines ud
        INNER JOIN pei_disciplines pd ON pd.discipline_id = ud.discipline_id
        WHERE ud.user_id = v_user_id
        AND pd.pei_id = p.id
        AND ud.active = true
      )
      OR pa.student_id = v_user_id
      OR EXISTS (
        SELECT 1 FROM users student
        WHERE student.id = pa.student_id
        AND student.responsible_id = v_user_id
      )
    )
  ) peis_query;

  RETURN COALESCE(v_result, jsonb_build_object('peis', '[]'::jsonb));
END;
$$;