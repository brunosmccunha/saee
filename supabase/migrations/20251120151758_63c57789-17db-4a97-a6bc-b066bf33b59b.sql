-- ============================================
-- FUNÇÃO RPC PARA BUSCAR PEI COM JOINS SEM TIMEOUT
-- Solução: Usar SECURITY DEFINER para evitar RLS recursivo
-- ============================================

CREATE OR REPLACE FUNCTION public.get_pei_full_data_by_id(p_pei_id uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_result json;
BEGIN
  -- Buscar todos os dados do PEI com joins diretos, sem acionar RLS
  SELECT json_build_object(
    'id', p.id,
    'paee_id', p.paee_id,
    'course_id', p.course_id,
    'course_period_id', p.course_period_id,
    'school_year', p.school_year,
    'school_semester', p.school_semester,
    'turno', p.turno,
    'coordinator_id', p.coordinator_id,
    'status', p.status,
    'created_at', p.created_at,
    'updated_at', p.updated_at,
    'created_by', p.created_by,
    'bond_id', p.bond_id,
    'paee', (
      SELECT json_build_object(
        'id', pa.id,
        'student_id', pa.student_id,
        'student', (
          SELECT json_build_object(
            'id', u.id,
            'name', u.name,
            'identifier', u.identifier
          )
          FROM users u
          WHERE u.id = pa.student_id
        )
      )
      FROM paees pa
      WHERE pa.id = p.paee_id
    ),
    'course', (
      SELECT json_build_object(
        'id', c.id,
        'name', c.name
      )
      FROM courses c
      WHERE c.id = p.course_id
    ),
    'course_period', CASE 
      WHEN p.course_period_id IS NOT NULL THEN (
        SELECT json_build_object(
          'id', cp.id,
          'period_number', cp.period_number,
          'period_type', cp.period_type,
          'course', (
            SELECT json_build_object(
              'id', c.id,
              'name', c.name
            )
            FROM courses c
            WHERE c.id = cp.course_id
          )
        )
        FROM course_periods cp
        WHERE cp.id = p.course_period_id
      )
      ELSE NULL
    END
  )
  INTO v_result
  FROM peis p
  WHERE p.id = p_pei_id;
  
  RETURN v_result;
END;
$$;

-- Comentário da função
COMMENT ON FUNCTION public.get_pei_full_data_by_id(uuid) IS 
'Busca dados completos de um PEI com SECURITY DEFINER para evitar timeout de RLS recursivo';
