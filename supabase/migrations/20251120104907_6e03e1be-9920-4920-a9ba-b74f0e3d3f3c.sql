-- Corrigir função get_pea_editing_data_secure - ordem dos parâmetros em user_can_access_pea_fast
-- O erro era: user_can_access_pea_fast(p_pea_id, v_user_id) 
-- Correto: user_can_access_pea_fast(v_user_id, p_pea_id)

DROP FUNCTION IF EXISTS get_pea_editing_data_secure(uuid, text);

CREATE OR REPLACE FUNCTION get_pea_editing_data_secure(
  p_pea_id uuid,
  p_user_email text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_can_access boolean;
  v_result jsonb;
BEGIN
  -- Buscar ID do usuário
  SELECT id INTO v_user_id
  FROM users
  WHERE email = p_user_email;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'USER_NOT_FOUND';
  END IF;

  -- Verificar acesso usando a ordem CORRETA dos parâmetros: (user_id, pea_id)
  SELECT user_can_access_pea_fast(v_user_id, p_pea_id) INTO v_can_access;

  IF NOT v_can_access THEN
    RAISE EXCEPTION 'PERMISSION_DENIED';
  END IF;

  -- Buscar dados do PEA com informações do estudante, PEI e PAEE
  SELECT jsonb_build_object(
    'pea', jsonb_build_object(
      'id', pea.id,
      'pei_id', pea.pei_id,
      'discipline_id', pea.discipline_id,
      'teacher_id', pea.teacher_id,
      'status', pea.status,
      'created_at', pea.created_at,
      'updated_at', pea.updated_at
    ),
    'student', jsonb_build_object(
      'id', student.id,
      'name', student.name,
      'email', student.email,
      'cpf', student.cpf,
      'birth_date', student.birth_date
    ),
    'pei', jsonb_build_object(
      'id', pei.id,
      'year', pei.year,
      'status', pei.status,
      'coordinator_id', pei.coordinator_id
    ),
    'paee', jsonb_build_object(
      'id', paee.id,
      'authorization_status', paee.authorization_status,
      'status', paee.status
    ),
    'discipline', jsonb_build_object(
      'id', disc.id,
      'name', disc.name
    ),
    'teacher', jsonb_build_object(
      'id', teacher.id,
      'name', teacher.name,
      'email', teacher.email
    )
  ) INTO v_result
  FROM peas pea
  JOIN peis pei ON pei.id = pea.pei_id
  JOIN paees paee ON paee.id = pei.paee_id
  JOIN users student ON student.id = paee.student_id
  LEFT JOIN disciplines disc ON disc.id = pea.discipline_id
  LEFT JOIN users teacher ON teacher.id = pea.teacher_id
  WHERE pea.id = p_pea_id;

  IF v_result IS NULL THEN
    RAISE EXCEPTION 'PEA_NOT_FOUND';
  END IF;

  RETURN v_result;
END;
$$;

-- Garantir permissões
GRANT EXECUTE ON FUNCTION get_pea_editing_data_secure(uuid, text) TO authenticated;