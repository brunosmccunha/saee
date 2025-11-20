-- ============================================================================
-- CRIAR RPC get_paees_with_relations para filtrar PAEEs com permissões
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_paees_with_relations()
RETURNS TABLE (
  paee_id uuid,
  paee_group_id uuid,
  paee_student_id uuid,
  paee_status text,
  paee_created_at timestamptz,
  paee_updated_at timestamptz,
  student_name text,
  student_identifier text,
  student_email text
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pa.id as paee_id,
    pa.group_id as paee_group_id,
    pa.student_id as paee_student_id,
    pa.status as paee_status,
    pa.created_at as paee_created_at,
    pa.updated_at as paee_updated_at,
    u.name as student_name,
    u.identifier as student_identifier,
    u.email as student_email
  FROM paees pa
  JOIN users u ON u.id = pa.student_id
  WHERE user_can_view_paee(pa.id, auth.uid())
  ORDER BY pa.created_at DESC;
END;
$$;

-- ============================================================================
-- CORRIGIR user_can_view_pei com debug temporário
-- Precisamos dropar e recriar porque estamos mudando os nomes dos parâmetros
-- ============================================================================

DROP FUNCTION IF EXISTS public.user_can_view_pei(uuid, uuid);

CREATE FUNCTION public.user_can_view_pei(pei_id uuid, p_user_id uuid DEFAULT auth.uid())
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_is_admin boolean;
  v_via_disciplines boolean;
  v_via_responsible boolean;
  v_via_coordenador boolean;
BEGIN
  -- Debug: Log entrada
  RAISE NOTICE '=== user_can_view_pei DEBUG ===';
  RAISE NOTICE 'pei_id: %, p_user_id: %', pei_id, p_user_id;
  
  IF p_user_id IS NULL THEN
    RAISE NOTICE 'p_user_id is NULL - returning false';
    RETURN false;
  END IF;
  
  -- 1. Verificar se é system admin
  v_is_admin := is_system_admin(p_user_id);
  RAISE NOTICE 'is_system_admin: %', v_is_admin;
  IF v_is_admin THEN
    RETURN true;
  END IF;
  
  -- 2. Verificar se é docente via disciplines
  SELECT EXISTS (
    SELECT 1
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_bonds ub ON ub.user_id = pa.student_id
    JOIN course_periods cp ON cp.course_id = ub.course_id
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE pei.id = pei_id
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND ud.user_id = p_user_id
      AND ud.active = true
  ) INTO v_via_disciplines;
  
  RAISE NOTICE 'via_disciplines: %', v_via_disciplines;
  IF v_via_disciplines THEN
    RETURN true;
  END IF;
  
  -- 3. Verificar se é responsável pelo estudante
  SELECT EXISTS (
    SELECT 1
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE pei.id = pei_id
      AND u.responsible_id = p_user_id
  ) INTO v_via_responsible;
  
  RAISE NOTICE 'via_responsible: %', v_via_responsible;
  IF v_via_responsible THEN
    RETURN true;
  END IF;
  
  -- 4. Verificar se é coordenador do curso
  SELECT EXISTS (
    SELECT 1
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_bonds ub ON ub.user_id = pa.student_id AND ub.type = 'Estudante' AND ub.active = true
    JOIN courses c ON c.id = ub.course_id
    WHERE pei.id = pei_id
      AND c.coordenador_id = p_user_id
  ) INTO v_via_coordenador;
  
  RAISE NOTICE 'via_coordenador: %', v_via_coordenador;
  IF v_via_coordenador THEN
    RETURN true;
  END IF;
  
  -- 5. Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_id
      AND pa.student_id = p_user_id
  ) THEN
    RAISE NOTICE 'is_own_student: true';
    RETURN true;
  END IF;
  
  RAISE NOTICE 'No permission found - returning false';
  RETURN false;
END;
$$;

-- ============================================================================
-- GRANT permissions
-- ============================================================================

GRANT EXECUTE ON FUNCTION public.get_paees_with_relations() TO authenticated;
GRANT EXECUTE ON FUNCTION public.user_can_view_pei(uuid, uuid) TO authenticated;