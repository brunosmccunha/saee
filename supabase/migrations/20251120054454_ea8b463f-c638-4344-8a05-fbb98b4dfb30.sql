-- Corrigir função user_can_view_pei - Regra 6 para docentes
-- A função atual tinha a Regra 6 errada, assumindo que docentes têm user_bonds.course_id
-- Na verdade: Estudantes têm user_bonds.course_id, Docentes têm user_disciplines → course_disciplines → courses

DROP FUNCTION IF EXISTS user_can_view_pei(uuid, uuid);

CREATE OR REPLACE FUNCTION user_can_view_pei(pei_id uuid, p_user_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_paee_group_id uuid;
BEGIN
  -- Buscar o grupo do PAEE associado ao PEI
  SELECT pa.group_id INTO v_paee_group_id
  FROM peis p
  JOIN paees pa ON pa.id = p.paee_id
  WHERE p.id = pei_id;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Regra 1: Administração Geral tem acesso total
  IF is_system_admin(p_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Regra 2: Coordenador do PEI
  IF EXISTS (
    SELECT 1 FROM peis WHERE id = pei_id AND coordinator_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 3: Estudante (dono do PAEE)
  IF EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = pei_id AND pa.student_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 4: Responsável do estudante
  IF EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    WHERE p.id = pei_id AND student.responsible_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 5: Admin/CLAI do mesmo grupo do PAEE
  IF EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE up.user_id = p_user_id 
      AND prof.group_id = v_paee_group_id
      AND prof.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Regra 6 CORRIGIDA: Docente com disciplinas ativas no curso do estudante
  -- Caminho correto: user_disciplines → course_disciplines → course_periods → student.user_bonds.course_id
  IF EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub_student ON ub_student.user_id = student.id
    JOIN course_periods cp ON cp.course_id = ub_student.course_id
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE p.id = pei_id
      AND ub_student.type = 'Estudante'
      AND ub_student.active = true
      AND cd.active = true
      AND ud.user_id = p_user_id
      AND ud.active = true
  ) THEN
    RETURN true;
  END IF;

  -- Regra 7: Coordenador do curso do estudante
  IF EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub ON ub.user_id = student.id
    JOIN courses c ON c.id = ub.course_id
    WHERE p.id = pei_id
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND c.coordenador_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- Garantir permissões
GRANT EXECUTE ON FUNCTION user_can_view_pei(uuid, uuid) TO authenticated;