-- ============================================================================
-- MIGRAÇÃO: Corrigir visibilidade de estudantes, demandas e alertas
-- ============================================================================

-- 1. Função SECURITY DEFINER para verificar se usuário pode ver estudante com PAEE
CREATE OR REPLACE FUNCTION user_can_view_student_with_paee(_student_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Admin Geral
  IF is_administracao_geral_admin(auth.uid()) THEN
    RETURN true;
  END IF;

  -- Admin do grupo do PAEE do estudante
  IF EXISTS (
    SELECT 1
    FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.student_id = _student_id
      AND pa.group_id = p.group_id
      AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Responsável do estudante
  IF EXISTS (
    SELECT 1
    FROM users_responsibles ur
    WHERE ur.student_id = _student_id
      AND ur.responsible_id = auth.uid()
  ) THEN
    RETURN true;
  END IF;

  -- Docente vinculado a disciplinas do estudante
  IF EXISTS (
    SELECT 1
    FROM user_disciplines ud
    WHERE ud.user_id = _student_id
      AND ud.teacher_id = auth.uid()
  ) THEN
    RETURN true;
  END IF;

  -- O próprio estudante
  IF auth.uid() = _student_id THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- 2. Policy para permitir visualização de estudantes via view segura
DROP POLICY IF EXISTS "students_view_with_paee_safe" ON users;
CREATE POLICY "students_view_with_paee_safe"
ON users
FOR SELECT
TO authenticated
USING (
  user_can_view_student_with_paee(id)
);

-- 3. Função SECURITY DEFINER para verificar se usuário pode ver demanda
CREATE OR REPLACE FUNCTION user_can_view_demand(_demand_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _demand_group_id uuid;
BEGIN
  -- Admin Geral
  IF is_administracao_geral_admin(auth.uid()) THEN
    RETURN true;
  END IF;

  -- Criador ou responsável pela demanda
  IF EXISTS (
    SELECT 1 FROM demands d
    WHERE d.id = _demand_id
      AND (d.created_by = auth.uid() OR d.assigned_to = auth.uid())
  ) THEN
    RETURN true;
  END IF;

  -- Admin do grupo do documento vinculado (via paee_id / pei_id / group_id direto)
  SELECT COALESCE(d.group_id, pa.group_id, pe.group_id)
  INTO _demand_group_id
  FROM demands d
  LEFT JOIN paees pa ON pa.id = d.paee_id
  LEFT JOIN peis pe ON pe.id = d.pei_id
  WHERE d.id = _demand_id;

  IF _demand_group_id IS NOT NULL AND EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = _demand_group_id
      AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- 4. Dropar e recriar RPC get_demands_enriched com nova assinatura
DROP FUNCTION IF EXISTS get_demands_enriched(text);

CREATE FUNCTION get_demands_enriched(user_email text)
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
  created_by_id uuid,
  created_by_name text,
  created_by_email text,
  assigned_to_id uuid,
  assigned_to_name text,
  assigned_to_email text,
  paee_id uuid,
  pei_id uuid,
  group_id uuid,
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
    d.created_by as created_by_id,
    cb.name as created_by_name,
    cb.email as created_by_email,
    d.assigned_to as assigned_to_id,
    at.name as assigned_to_name,
    at.email as assigned_to_email,
    d.paee_id,
    d.pei_id,
    d.group_id,
    g.name as group_name
  FROM demands d
  LEFT JOIN users cb ON cb.id = d.created_by
  LEFT JOIN users at ON at.id = d.assigned_to
  LEFT JOIN groups g ON g.id = d.group_id
  WHERE user_can_view_demand(d.id);
END;
$$;

-- 5. Função SECURITY DEFINER para verificar se usuário pode ver alertas de prazo
CREATE OR REPLACE FUNCTION user_can_view_deadline_alert(_alert_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _alert_record RECORD;
BEGIN
  -- Admin Geral
  IF is_administracao_geral_admin(auth.uid()) THEN
    RETURN true;
  END IF;

  -- Buscar informações do alerta
  SELECT coordenador_id, responsavel_id
  INTO _alert_record
  FROM deadline_alerts
  WHERE id = _alert_id;

  -- Coordenador ou responsável do alerta
  IF auth.uid() IN (_alert_record.coordenador_id, _alert_record.responsavel_id) THEN
    RETURN true;
  END IF;

  -- Admin do grupo (via tipo de documento)
  IF EXISTS (
    SELECT 1
    FROM deadline_alerts da
    LEFT JOIN peis pe ON pe.id = da.registro_id AND da.tipo = 'PEI'
    LEFT JOIN paees pa_pei ON pa_pei.id = pe.paee_id
    LEFT JOIN paees pa_direct ON pa_direct.id = da.registro_id AND da.tipo = 'PAEE'
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE da.id = _alert_id
      AND COALESCE(pa_pei.group_id, pa_direct.group_id) = p.group_id
      AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- 6. Policy para deadline_alerts
DROP POLICY IF EXISTS "deadline_alerts_view_permitted" ON deadline_alerts;
CREATE POLICY "deadline_alerts_view_permitted"
ON deadline_alerts
FOR SELECT
TO authenticated
USING (user_can_view_deadline_alert(id));

-- 7. Dropar e recriar RPC get_user_deadline_alerts
DROP FUNCTION IF EXISTS get_user_deadline_alerts();

CREATE FUNCTION get_user_deadline_alerts()
RETURNS TABLE (
  id uuid,
  tipo text,
  prazo_vencimento timestamptz,
  status text,
  dias_ate_vencimento int,
  registro_id uuid,
  coordenador_id uuid,
  responsavel_id uuid,
  criado_em timestamptz,
  atualizado_em timestamptz
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    da.id,
    da.tipo,
    da.prazo_vencimento,
    da.status,
    da.dias_ate_vencimento,
    da.registro_id,
    da.coordenador_id,
    da.responsavel_id,
    da.criado_em,
    da.atualizado_em
  FROM deadline_alerts da
  WHERE user_can_view_deadline_alert(da.id)
  ORDER BY da.prazo_vencimento ASC;
END;
$$;