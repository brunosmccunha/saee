-- ========================================
-- CORREÇÃO: Remover políticas recursivas e ajustar funções
-- ========================================

-- PASSO 1: Remover políticas que causam recursão infinita em user_profiles
DROP POLICY IF EXISTS "users_view_own_profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "administracao_geral_view_all_user_profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "group_admins_view_group_user_profiles" ON public.user_profiles;

-- PASSO 2: Corrigir user_can_view_demand - usar JOIN com profiles ao invés de up.group_id
CREATE OR REPLACE FUNCTION user_can_view_demand(demand_id uuid, user_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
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
  
  -- ✅ CORRIGIDO: Verificar se tem acesso via group_id (JOIN com profiles)
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN user_profiles up ON up.user_id = v_user_id
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = demand_id 
    AND d.group_id = p.group_id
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

-- PASSO 3: Converter get_own_user_profile_complete para SECURITY INVOKER
CREATE OR REPLACE FUNCTION get_own_user_profile_complete()
RETURNS TABLE (
  id UUID,
  email TEXT,
  name TEXT,
  type TEXT,
  identifier TEXT,
  force_password_change BOOLEAN,
  created_at TIMESTAMPTZ,
  birth_date DATE,
  responsible_id UUID
)
LANGUAGE plpgsql
STABLE
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.name,
    u.type,
    u.identifier,
    COALESCE(u.force_password_change, FALSE) as force_password_change,
    u.created_at,
    -- ✅ PROTEÇÃO: birth_date só retorna se usuário tiver permissão
    CASE 
      WHEN user_can_view_sensitive_data(u.id) THEN u.birth_date 
      ELSE NULL 
    END as birth_date,
    -- ✅ PROTEÇÃO: responsible_id só retorna se usuário tiver permissão
    CASE 
      WHEN user_can_view_sensitive_data(u.id) THEN u.responsible_id 
      ELSE NULL 
    END as responsible_id
  FROM users u
  WHERE u.id = v_user_id;
END;
$$;

-- PASSO 4: Converter get_demands_enriched para SECURITY INVOKER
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
STABLE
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

-- Comentários
COMMENT ON FUNCTION user_can_view_demand IS 'Verifica se usuário tem permissão para ver uma demand específica (SECURITY INVOKER - usa auth.uid())';
COMMENT ON FUNCTION get_own_user_profile_complete() IS 'Retorna perfil completo do usuário autenticado (SECURITY INVOKER - usa RLS)';
COMMENT ON FUNCTION get_demands_enriched IS 'Retorna demands com dados enriquecidos (SECURITY INVOKER - usa RLS)';