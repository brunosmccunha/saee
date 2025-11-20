-- FASE 1.2: Criar RPC consolidada para buscar demands com dados enriquecidos
-- Substitui 4 queries separadas por 1 única, reduzindo latência em ~75%

-- Função auxiliar para verificar se usuário pode ver uma demand
CREATE OR REPLACE FUNCTION user_can_view_demand(demand_id uuid, user_email text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Buscar ID do usuário
  SELECT id INTO v_user_id FROM users WHERE email = user_email;
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- Verificar se é criador ou responsável pela demand
  IF EXISTS (
    SELECT 1 FROM demands d 
    WHERE d.id = demand_id 
    AND (d.created_by = v_user_id OR d.assigned_to = v_user_id)
  ) THEN
    RETURN true;
  END IF;
  
  -- Verificar se tem acesso via group_id
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN user_profiles up ON up.user_id = v_user_id
    WHERE d.id = demand_id 
    AND d.group_id = up.group_id
  ) THEN
    RETURN true;
  END IF;
  
  -- Verificar se tem acesso via PAEE
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN paees p ON p.id = d.paee_id
    WHERE d.id = demand_id
    AND (
      -- É o estudante
      p.student_id = v_user_id
      -- Ou é responsável do estudante
      OR EXISTS (
        SELECT 1 FROM user_bonds ub
        WHERE ub.user_id = v_user_id
        AND ub.identifier = (SELECT identifier FROM users WHERE id = p.student_id)
        AND ub.type = 'Responsável'
        AND ub.active = true
      )
    )
  ) THEN
    RETURN true;
  END IF;
  
  -- Verificar se tem acesso via PEI (como professor da disciplina)
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN peis pei ON pei.id = d.pei_id
    INNER JOIN pei_disciplines pd ON pd.pei_id = pei.id
    INNER JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE d.id = demand_id
    AND ud.user_id = v_user_id
    AND ud.active = true
  ) THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;

-- RPC principal que retorna demands enriquecidas
CREATE OR REPLACE FUNCTION get_demands_enriched(user_email text)
RETURNS TABLE (
  id uuid,
  title text,
  description text,
  status demand_status,
  priority demand_priority,
  created_at timestamptz,
  updated_at timestamptz,
  due_date timestamptz,
  completed_at timestamptz,
  group_id uuid,
  paee_id uuid,
  pei_id uuid,
  created_by uuid,
  assigned_to uuid,
  -- Dados enriquecidos
  paee_student_name text,
  paee_student_identifier text,
  pei_course_name text,
  pei_turno text,
  created_by_name text,
  assigned_to_name text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    d.id,
    d.title,
    d.description,
    d.status,
    d.priority,
    d.created_at,
    d.updated_at,
    d.due_date,
    d.completed_at,
    d.group_id,
    d.paee_id,
    d.pei_id,
    d.created_by,
    d.assigned_to,
    -- Dados do PAEE
    u_student.name as paee_student_name,
    u_student.identifier as paee_student_identifier,
    -- Dados do PEI
    c.name as pei_course_name,
    pei.turno as pei_turno,
    -- Usuários
    u_created.name as created_by_name,
    u_assigned.name as assigned_to_name
  FROM demands d
  LEFT JOIN paees pa ON pa.id = d.paee_id
  LEFT JOIN users u_student ON u_student.id = pa.student_id
  LEFT JOIN peis pei ON pei.id = d.pei_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN users u_created ON u_created.id = d.created_by
  LEFT JOIN users u_assigned ON u_assigned.id = d.assigned_to
  WHERE user_can_view_demand(d.id, user_email)
  ORDER BY d.created_at DESC;
END;
$$;

-- Comentários para documentação
COMMENT ON FUNCTION user_can_view_demand IS 'Verifica se usuário tem permissão para ver uma demand específica';
COMMENT ON FUNCTION get_demands_enriched IS 'Retorna demands com dados enriquecidos (PAEE, PEI, usuários) em uma única query otimizada';