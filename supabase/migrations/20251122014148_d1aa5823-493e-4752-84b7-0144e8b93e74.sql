-- ========================================
-- ROLLBACK DA MIGRATION 20251122000117
-- Restaurar estado anterior estável
-- ========================================

-- 1. DROPAR TUDO QUE FOI CRIADO/ALTERADO NA MIGRATION PROBLEMÁTICA
DROP POLICY IF EXISTS "students_view_with_paee_safe" ON users;
DROP FUNCTION IF EXISTS user_can_view_student_with_paee(uuid);

DROP POLICY IF EXISTS "deadline_alerts_view_permitted" ON deadline_alerts;
DROP FUNCTION IF EXISTS user_can_view_deadline_alert(uuid);

DROP FUNCTION IF EXISTS get_user_deadline_alerts();
DROP FUNCTION IF EXISTS get_demands_enriched(text);
DROP FUNCTION IF EXISTS user_can_view_demand(uuid);

-- 2. RESTAURAR VERSÕES ESTÁVEIS DAS FUNÇÕES

-- 2.1. Restaurar user_can_view_demand com 2 parâmetros (versão estável)
CREATE OR REPLACE FUNCTION user_can_view_demand(demand_id uuid, user_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_demand_group_id uuid;
  v_user_group_ids uuid[];
BEGIN
  -- Get user ID
  SELECT id INTO v_user_id
  FROM users
  WHERE email = user_email;

  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- System admin can view all
  IF is_administracao_geral_admin(v_user_id) THEN
    RETURN true;
  END IF;

  -- Check if user created or is assigned to demand
  IF EXISTS (
    SELECT 1 FROM demands
    WHERE id = demand_id
    AND (created_by = v_user_id OR assigned_to = v_user_id)
  ) THEN
    RETURN true;
  END IF;

  -- Get demand's group
  SELECT group_id INTO v_demand_group_id
  FROM demands
  WHERE id = demand_id;

  IF v_demand_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Get user's groups where they are admin
  SELECT ARRAY_AGG(DISTINCT p.group_id)
  INTO v_user_group_ids
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id
  AND p.name IN ('Administradores', 'CLAI');

  -- Check if user is admin of demand's group
  IF v_demand_group_id = ANY(v_user_group_ids) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- 2.2. Restaurar get_demands_enriched (versão estável)
CREATE OR REPLACE FUNCTION get_demands_enriched(user_email text)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  status text,
  priority text,
  due_date timestamptz,
  created_at timestamptz,
  updated_at timestamptz,
  completed_at timestamptz,
  created_by uuid,
  assigned_to uuid,
  paee_id uuid,
  pei_id uuid,
  group_id uuid,
  creator_name text,
  creator_email text,
  assigned_name text,
  assigned_email text,
  student_name text,
  student_identifier text,
  course_name text,
  group_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.title,
    d.description,
    d.status::text,
    d.priority::text,
    d.due_date,
    d.created_at,
    d.updated_at,
    d.completed_at,
    d.created_by,
    d.assigned_to,
    d.paee_id,
    d.pei_id,
    d.group_id,
    creator.name AS creator_name,
    creator.email AS creator_email,
    assigned.name AS assigned_name,
    assigned.email AS assigned_email,
    COALESCE(paee_student.name, pei_student.name) AS student_name,
    COALESCE(paee_student.identifier, pei_student.identifier) AS student_identifier,
    COALESCE(paee_course.name, pei_course.name) AS course_name,
    g.name AS group_name
  FROM demands d
  LEFT JOIN users creator ON creator.id = d.created_by
  LEFT JOIN users assigned ON assigned.id = d.assigned_to
  LEFT JOIN paees ON paees.id = d.paee_id
  LEFT JOIN users paee_student ON paee_student.id = paees.student_id
  LEFT JOIN user_bonds paee_bond ON paee_bond.user_id = paees.student_id AND paee_bond.active = true
  LEFT JOIN courses paee_course ON paee_course.id = paee_bond.course_id
  LEFT JOIN peis ON peis.id = d.pei_id
  LEFT JOIN users pei_student ON pei_student.id = peis.student_id
  LEFT JOIN user_bonds pei_bond ON pei_bond.user_id = peis.student_id AND pei_bond.active = true
  LEFT JOIN courses pei_course ON pei_course.id = pei_bond.course_id
  LEFT JOIN groups g ON g.id = d.group_id
  WHERE user_can_view_demand(d.id, user_email);
END;
$$;

-- 2.3. Restaurar get_user_deadline_alerts (versão estável da migration 20251120053514)
CREATE OR REPLACE FUNCTION get_user_deadline_alerts()
RETURNS TABLE (
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento timestamptz,
  dias_ate_vencimento integer,
  status text,
  criado_em timestamptz,
  atualizado_em timestamptz,
  responsavel_id uuid,
  coordenador_id uuid,
  responsavel_nome text,
  responsavel_email text,
  coordenador_nome text,
  coordenador_email text,
  student_id uuid,
  student_name text,
  student_identifier text,
  student_email text,
  student_birth_date date,
  course_id uuid,
  course_name text,
  course_nivel text,
  course_formacao text,
  module_number integer,
  document_id uuid
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_is_admin boolean;
  v_user_groups uuid[];
BEGIN
  -- Get current user
  v_user_id := auth.uid();
  
  SELECT email INTO v_user_email
  FROM users
  WHERE id = v_user_id;

  IF v_user_email IS NULL THEN
    RETURN;
  END IF;

  -- Check if system admin
  v_is_admin := is_administracao_geral_admin(v_user_id);

  -- Get user's admin groups
  IF NOT v_is_admin THEN
    SELECT ARRAY_AGG(DISTINCT p.group_id)
    INTO v_user_groups
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id
    AND p.name IN ('Administradores', 'CLAI');
  END IF;

  RETURN QUERY
  WITH pei_alerts AS (
    SELECT
      gen_random_uuid() AS id,
      'PEI' AS tipo,
      pm.id AS registro_id,
      pm.deadline AS prazo_vencimento,
      EXTRACT(DAY FROM (pm.deadline - CURRENT_DATE))::integer AS dias_ate_vencimento,
      pm.status::text AS status,
      pm.created_at AS criado_em,
      pm.updated_at AS atualizado_em,
      pei.responsavel_id,
      pei.coordenador_id,
      resp.name AS responsavel_nome,
      resp.email AS responsavel_email,
      coord.name AS coordenador_nome,
      coord.email AS coordenador_email,
      student.id AS student_id,
      student.name AS student_name,
      student.identifier AS student_identifier,
      student.email AS student_email,
      student.birth_date AS student_birth_date,
      course.id AS course_id,
      course.name AS course_name,
      course.nivel AS course_nivel,
      course.formacao AS course_formacao,
      pm.module_number,
      pei.id AS document_id
    FROM pei_modules pm
    JOIN peis pei ON pei.id = pm.pei_id
    JOIN users student ON student.id = pei.student_id
    LEFT JOIN user_bonds ub ON ub.user_id = student.id AND ub.active = true
    LEFT JOIN courses course ON course.id = ub.course_id
    LEFT JOIN users resp ON resp.id = pei.responsavel_id
    LEFT JOIN users coord ON coord.id = pei.coordenador_id
    WHERE pm.deadline IS NOT NULL
    AND pm.status IN ('nao_iniciado', 'em_andamento')
    AND (
      v_is_admin
      OR pei.responsavel_id = v_user_id
      OR pei.coordenador_id = v_user_id
      OR (pei.group_id = ANY(v_user_groups))
    )
  ),
  pea_alerts AS (
    SELECT
      gen_random_uuid() AS id,
      'PEA' AS tipo,
      pm.id AS registro_id,
      pm.deadline AS prazo_vencimento,
      EXTRACT(DAY FROM (pm.deadline - CURRENT_DATE))::integer AS dias_ate_vencimento,
      pm.status::text AS status,
      pm.created_at AS criado_em,
      pm.updated_at AS atualizado_em,
      pea.responsavel_id,
      pea.coordenador_id,
      resp.name AS responsavel_nome,
      resp.email AS responsavel_email,
      coord.name AS coordenador_nome,
      coord.email AS coordenador_email,
      student.id AS student_id,
      student.name AS student_name,
      student.identifier AS student_identifier,
      student.email AS student_email,
      student.birth_date AS student_birth_date,
      course.id AS course_id,
      course.name AS course_name,
      course.nivel AS course_nivel,
      course.formacao AS course_formacao,
      pm.module_number,
      pea.id AS document_id
    FROM pea_modules pm
    JOIN peas pea ON pea.id = pm.pea_id
    JOIN users student ON student.id = pea.student_id
    LEFT JOIN user_bonds ub ON ub.user_id = student.id AND ub.active = true
    LEFT JOIN courses course ON course.id = ub.course_id
    LEFT JOIN users resp ON resp.id = pea.responsavel_id
    LEFT JOIN users coord ON coord.id = pea.coordenador_id
    WHERE pm.deadline IS NOT NULL
    AND pm.status IN ('nao_iniciado', 'em_andamento')
    AND (
      v_is_admin
      OR pea.responsavel_id = v_user_id
      OR pea.coordenador_id = v_user_id
      OR (pea.group_id = ANY(v_user_groups))
    )
  ),
  rai_alerts AS (
    SELECT
      gen_random_uuid() AS id,
      'RAI' AS tipo,
      rm.id AS registro_id,
      rm.deadline AS prazo_vencimento,
      EXTRACT(DAY FROM (rm.deadline - CURRENT_DATE))::integer AS dias_ate_vencimento,
      rm.status::text AS status,
      rm.created_at AS criado_em,
      rm.updated_at AS atualizado_em,
      rai.responsavel_id,
      rai.coordenador_id,
      resp.name AS responsavel_nome,
      resp.email AS responsavel_email,
      coord.name AS coordenador_nome,
      coord.email AS coordenador_email,
      student.id AS student_id,
      student.name AS student_name,
      student.identifier AS student_identifier,
      student.email AS student_email,
      student.birth_date AS student_birth_date,
      course.id AS course_id,
      course.name AS course_name,
      course.nivel AS course_nivel,
      course.formacao AS course_formacao,
      rm.module_number,
      rai.id AS document_id
    FROM rai_modules rm
    JOIN rais rai ON rai.id = rm.rai_id
    JOIN peas pea ON pea.id = rai.pea_id
    JOIN users student ON student.id = pea.student_id
    LEFT JOIN user_bonds ub ON ub.user_id = student.id AND ub.active = true
    LEFT JOIN courses course ON course.id = ub.course_id
    LEFT JOIN users resp ON resp.id = rai.responsavel_id
    LEFT JOIN users coord ON coord.id = rai.coordenador_id
    WHERE rm.deadline IS NOT NULL
    AND rm.status IN ('nao_iniciado', 'em_andamento')
    AND (
      v_is_admin
      OR rai.responsavel_id = v_user_id
      OR rai.coordenador_id = v_user_id
      OR (rai.group_id = ANY(v_user_groups))
    )
  )
  SELECT * FROM pei_alerts
  UNION ALL
  SELECT * FROM pea_alerts
  UNION ALL
  SELECT * FROM rai_alerts
  ORDER BY prazo_vencimento ASC;
END;
$$;