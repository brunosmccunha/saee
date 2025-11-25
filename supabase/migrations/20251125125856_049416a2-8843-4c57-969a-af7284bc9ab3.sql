-- Corrigir verificação de responsáveis na função get_pei_with_peas_and_rais
-- Remove a verificação incorreta via user_bonds.identifier e usa users.responsible_id

CREATE OR REPLACE FUNCTION public.get_pei_with_peas_and_rais(p_paee_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
  v_user_id uuid;
BEGIN
  -- Get current user
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  -- Build the result with PEIs, PEAs and RAIs
  SELECT jsonb_build_object(
    'peis', COALESCE(
      (
        SELECT jsonb_agg(
          jsonb_build_object(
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
              'formacao', c.formacao
            ),
            'course_period', jsonb_build_object(
              'id', cp.id,
              'period_number', cp.period_number,
              'period_type', cp.period_type
            ),
            'coordinator', jsonb_build_object(
              'id', coord.id,
              'name', coord.name,
              'email', coord.email
            ),
            'peas', COALESCE(
              (
                SELECT jsonb_agg(
                  jsonb_build_object(
                    'id', pea.id,
                    'pei_id', pea.pei_id,
                    'discipline_id', pea.discipline_id,
                    'status', pea.status,
                    'created_at', pea.created_at,
                    'updated_at', pea.updated_at,
                    'discipline', jsonb_build_object(
                      'id', d.id,
                      'name', d.name,
                      'description', d.description
                    ),
                    'teacher', jsonb_build_object(
                      'id', t.id,
                      'name', t.name,
                      'email', t.email
                    ),
                    'rais_count', (
                      SELECT COUNT(*)
                      FROM rais r
                      WHERE r.pea_id = pea.id
                    )
                  )
                )
                FROM peas pea
                LEFT JOIN pei_disciplines pd ON pd.id = pea.discipline_id
                LEFT JOIN disciplines d ON d.id = pd.discipline_id
                LEFT JOIN users t ON t.id = pd.teacher_id
                WHERE pea.pei_id = p.id
              ), '[]'::jsonb
            )
          )
        )
        FROM peis p
        LEFT JOIN courses c ON c.id = p.course_id
        LEFT JOIN course_periods cp ON cp.id = p.course_period_id
        LEFT JOIN users coord ON coord.id = c.coordenador_id
        INNER JOIN paees pa ON pa.id = p.paee_id
        WHERE p.paee_id = p_paee_id
        AND (
          -- Admin geral
          is_administracao_geral_admin(v_user_id)
          -- Coordenador do curso
          OR c.coordenador_id = v_user_id
          -- Professor com PEA no PEI
          OR EXISTS (
            SELECT 1 FROM peas pea
            INNER JOIN pei_disciplines pd ON pd.id = pea.discipline_id
            WHERE pea.pei_id = p.id
            AND pd.teacher_id = v_user_id
          )
          -- Estudante
          OR pa.student_id = v_user_id
          -- Responsável pelo estudante (CORREÇÃO APLICADA)
          OR EXISTS (
            SELECT 1 FROM users student
            WHERE student.id = pa.student_id
            AND student.responsible_id = v_user_id
          )
        )
      ), '[]'::jsonb
    )
  ) INTO v_result;

  RETURN v_result;
END;
$$;