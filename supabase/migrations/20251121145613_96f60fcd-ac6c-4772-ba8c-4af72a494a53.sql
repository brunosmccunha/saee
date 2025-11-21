-- ============================================================================
-- CORREÇÃO: Páginas PAEEPEIs e RAI Consolidated
-- ============================================================================
-- 1. Corrige RPC get_pei_with_peas_and_rais para incluir admin geral e admin de grupo
-- 2. Simplifica policies de peis para usar user_can_view_pei

-- ============================================================================
-- PARTE 1: CORRIGIR RPC get_pei_with_peas_and_rais
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_pei_with_peas_and_rais(p_paee_id uuid, user_email text)
RETURNS TABLE (
  -- Dados do PEI
  pei_id uuid,
  pei_status text,
  pei_turno text,
  pei_course_id uuid,
  pei_course_name text,
  pei_created_at timestamptz,
  pei_updated_at timestamptz,
  -- Dados da disciplina do PEI
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  discipline_description text,
  -- Dados do PEA
  pea_id uuid,
  pea_status text,
  pea_teacher_id uuid,
  pea_teacher_name text,
  pea_teacher_email text,
  pea_updated_at timestamptz,
  -- Dados do RAI
  rai_id uuid,
  rai_status text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_paee_group_id uuid;
BEGIN
  -- Buscar ID do usuário
  SELECT id INTO v_user_id FROM users WHERE email = user_email;
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não encontrado';
  END IF;

  -- Buscar group_id do PAEE
  SELECT group_id INTO v_paee_group_id FROM paees WHERE id = p_paee_id;

  RETURN QUERY
  WITH accessible_peis AS (
    -- Buscar PEIs que o usuário tem acesso
    SELECT DISTINCT pei.*
    FROM peis pei
    WHERE pei.paee_id = p_paee_id
    AND (
      -- ✅ ADICIONAR: Admin geral (system admin)
      is_system_admin(v_user_id)
      -- ✅ ADICIONAR: Admin do grupo
      OR (v_paee_group_id IS NOT NULL AND user_is_group_admin(v_user_id, v_paee_group_id))
      -- É coordenador do curso
      OR EXISTS (
        SELECT 1 FROM courses c
        WHERE c.id = pei.course_id
        AND c.coordenador_id = v_user_id
      )
      -- Ou é professor de alguma disciplina do PEI
      OR EXISTS (
        SELECT 1 FROM pei_disciplines pd
        INNER JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
        WHERE pd.pei_id = pei.id
        AND ud.user_id = v_user_id
        AND ud.active = true
      )
      -- Ou tem acesso ao PAEE (é o estudante ou responsável)
      OR EXISTS (
        SELECT 1 FROM paees pa
        WHERE pa.id = pei.paee_id
        AND (
          pa.student_id = v_user_id
          OR EXISTS (
            SELECT 1 FROM user_bonds ub
            WHERE ub.user_id = v_user_id
            AND ub.identifier = (SELECT identifier FROM users WHERE id = pa.student_id)
            AND ub.type = 'Responsável'
            AND ub.active = true
          )
        )
      )
    )
  )
  SELECT
    pei.id as pei_id,
    pei.status as pei_status,
    pei.turno as pei_turno,
    pei.course_id as pei_course_id,
    c.name as pei_course_name,
    pei.created_at as pei_created_at,
    pei.updated_at as pei_updated_at,
    -- Disciplina do PEI
    pd.id as pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    d.description as discipline_description,
    -- PEA
    pea.id as pea_id,
    pea.status as pea_status,
    pea.teacher_id as pea_teacher_id,
    u_teacher.name as pea_teacher_name,
    u_teacher.email as pea_teacher_email,
    pea.updated_at as pea_updated_at,
    -- RAI
    rai.id as rai_id,
    rai.status as rai_status
  FROM accessible_peis pei
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN pei_disciplines pd ON pd.pei_id = pei.id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN peas pea ON pea.pei_discipline_id = pd.id
  LEFT JOIN users u_teacher ON u_teacher.id = pea.teacher_id
  LEFT JOIN rais rai ON rai.pea_id = pea.id
  ORDER BY pei.created_at DESC, d.name, pea.updated_at DESC;
END;
$$;

COMMENT ON FUNCTION get_pei_with_peas_and_rais IS 'Retorna PEIs com PEAs e RAIs, incluindo verificações para admin geral e admin de grupo';


-- ============================================================================
-- PARTE 2: SIMPLIFICAR POLICIES DE PEIS
-- ============================================================================

-- Remover todas as policies SELECT antigas de peis
DROP POLICY IF EXISTS peis_select ON public.peis;
DROP POLICY IF EXISTS peis_select_optimized ON public.peis;
DROP POLICY IF EXISTS peis_temp_select ON public.peis;
DROP POLICY IF EXISTS allow_select_for_fk_validation ON public.peis;
DROP POLICY IF EXISTS admins_see_all_peis ON public.peis;
DROP POLICY IF EXISTS coordinators_see_course_peis ON public.peis;
DROP POLICY IF EXISTS teachers_see_discipline_peis ON public.peis;
DROP POLICY IF EXISTS students_see_own_peis ON public.peis;
DROP POLICY IF EXISTS guardians_see_minor_peis ON public.peis;
DROP POLICY IF EXISTS users_see_allowed_peis ON public.peis;

-- Criar policy SELECT consolidada usando user_can_view_pei
-- A função user_can_view_pei já inclui todas as verificações necessárias:
-- - is_system_admin
-- - user_is_group_admin
-- - coordinator
-- - teacher
-- - student
-- - guardian
CREATE POLICY peis_select_view
ON public.peis
FOR SELECT TO authenticated
USING (user_can_view_pei(id, auth.uid()));

COMMENT ON POLICY peis_select_view ON public.peis IS 'Permite SELECT em peis usando a função user_can_view_pei que consolida todas as regras de acesso';