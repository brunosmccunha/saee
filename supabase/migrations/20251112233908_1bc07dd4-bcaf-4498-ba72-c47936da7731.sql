-- =====================================================
-- CORREÇÃO DE SEGURANÇA: Eliminar recursão em RLS
-- =====================================================

-- 1. CORRIGIR POLÍTICAS DE audit_logs
-- Remover política antiga que usa is_system_admin(email)
DROP POLICY IF EXISTS "audit_logs_select_policy" ON audit_logs;

-- Criar nova política usando has_role (sem recursão)
CREATE POLICY "admins_view_audit_logs" ON audit_logs
FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'system_admin'));

-- 2. CORRIGIR POLÍTICAS DE permissions
-- Remover políticas antigas
DROP POLICY IF EXISTS "permissions_select_policy" ON permissions;
DROP POLICY IF EXISTS "permissions_modify_policy" ON permissions;

-- Criar novas políticas usando has_role
CREATE POLICY "admins_view_permissions" ON permissions
FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'system_admin'));

CREATE POLICY "admins_manage_permissions" ON permissions
FOR ALL TO authenticated
USING (has_role(auth.uid(), 'system_admin'))
WITH CHECK (has_role(auth.uid(), 'system_admin'));

-- 3. PROTEGER VIEW pea_editing_data COM FUNÇÃO SECURITY DEFINER
-- Criar função segura que substitui a view
CREATE OR REPLACE FUNCTION get_pea_editing_data_secure(p_pea_id uuid DEFAULT NULL)
RETURNS TABLE (
  pea_id uuid,
  pei_discipline_id uuid,
  pei_updated_at timestamp with time zone,
  pea_updated_at timestamp with time zone,
  pei_id uuid,
  paee_id uuid,
  turno text,
  school_semester text,
  school_year integer,
  course_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  student_id uuid,
  student_name text,
  student_identifier text
)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    pea.id AS pea_id,
    pea.pei_discipline_id,
    pea.pei_updated_at,
    pea.updated_at AS pea_updated_at,
    pei.id AS pei_id,
    pei.paee_id,
    pei.turno,
    pei.school_semester,
    pei.school_year,
    c.id AS course_id,
    c.name AS course_name,
    cp.period_number,
    cp.period_type,
    u.id AS student_id,
    u.name AS student_name,
    u.identifier AS student_identifier
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees paee ON paee.id = pei.paee_id
  JOIN users u ON u.id = paee.student_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  WHERE 
    (p_pea_id IS NULL OR pea.id = p_pea_id)
    AND (
      -- Admins e CLAI veem tudo
      has_role(auth.uid(), 'system_admin')
      OR has_role(auth.uid(), 'clai_admin')
      -- Estudante vê seus próprios dados
      OR u.id = auth.uid()
      -- Responsável vê dados do estudante menor
      OR u.responsible_id = auth.uid()
      -- Coordenador vê dados do curso
      OR EXISTS (
        SELECT 1 FROM courses co 
        WHERE co.id = pei.course_id 
          AND co.coordenador_id = auth.uid()
      )
      -- Professor vê dados de suas disciplinas
      OR EXISTS (
        SELECT 1 FROM user_disciplines ud
        WHERE ud.discipline_id = pd.discipline_id
          AND ud.user_id = auth.uid()
          AND ud.active = true
      )
    )
$$;