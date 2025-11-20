-- Recriar função user_can_view_pei com DEFAULT auth.uid() no segundo parâmetro
-- Isso permite que a função seja chamada com 1 ou 2 parâmetros

CREATE OR REPLACE FUNCTION public.user_can_view_pei(
  pei_id uuid,
  p_user_id uuid DEFAULT auth.uid()
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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

  -- Regra 1: Administração Geral
  IF is_system_admin(p_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Regra 2: Coordenador do PEI
  IF EXISTS (
    SELECT 1 FROM peis WHERE id = pei_id AND coordinator_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 3: Estudante
  IF EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = pei_id AND pa.student_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 4: Responsável
  IF EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    WHERE p.id = pei_id AND student.responsible_id = p_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Regra 5: Admin/CLAI do grupo do PAEE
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
$function$;

-- Garantir permissões
GRANT EXECUTE ON FUNCTION public.user_can_view_pei(uuid, uuid) TO authenticated;