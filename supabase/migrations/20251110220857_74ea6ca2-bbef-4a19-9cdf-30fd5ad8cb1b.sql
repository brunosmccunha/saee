-- FASE 1: Criar Security Definer Functions para eliminar recursão

-- Função auxiliar para pegar ID do usuário atual
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM users WHERE email = (auth.jwt() ->> 'email') LIMIT 1;
$$;

-- Função auxiliar para pegar estudantes menores do responsável
CREATE OR REPLACE FUNCTION get_user_minor_students(p_user_id uuid)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id as student_id FROM users WHERE responsible_id = p_user_id;
$$;

-- 1. Função para verificar se usuário pode ver PEA (sem recursão)
CREATE OR REPLACE FUNCTION can_view_pea(p_user_id uuid, p_pea_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin((SELECT email FROM users WHERE id = p_user_id))
    OR
    EXISTS (SELECT 1 FROM peas WHERE id = p_pea_id AND teacher_id = p_user_id)
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE p.id = p_pea_id AND c.coordenador_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = p_pea_id 
        AND pa.student_id IN (
          SELECT student_id FROM get_user_minor_students(p_user_id)
        )
    );
$$;

-- 2. Simplificar política RLS de peas
DROP POLICY IF EXISTS "Coordenador vê PEAs do curso" ON peas;
DROP POLICY IF EXISTS "Professor vê próprios PEAs" ON peas;
DROP POLICY IF EXISTS "Responsável vê PEAs de menores" ON peas;
DROP POLICY IF EXISTS "Admin vê todos PEAs" ON peas;
DROP POLICY IF EXISTS "Usuários autorizados podem ver PEAs" ON peas;

CREATE POLICY "Usuário pode ver PEA autorizado"
ON peas FOR SELECT
USING (can_view_pea(get_current_user_id(), id));

-- FASE 2: Corrigir get_all_rais_for_export() para filtrar por coordenador

CREATE OR REPLACE FUNCTION get_all_rais_for_export()
RETURNS TABLE(
  rai_id uuid,
  rai_status text,
  pea_id uuid,
  discipline_name text,
  teacher_name text,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_email text;
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_email := (auth.jwt() ->> 'email');
  SELECT id INTO v_user_id FROM users WHERE email = v_user_email;
  v_is_admin := is_system_admin(v_user_email);
  
  RETURN QUERY
  SELECT 
    r.id as rai_id,
    r.status as rai_status,
    r.pea_id,
    d.name as discipline_name,
    t.name as teacher_name,
    u.id as student_id,
    u.name as student_name,
    ub.identifier as student_identifier,
    c.name as course_name
  FROM rais r
  JOIN peas p ON p.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN users t ON t.id = p.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN user_bonds ub ON ub.user_id = u.id AND ub.type = 'Estudante' AND ub.active = true
  WHERE 
    v_is_admin = true
    OR
    (c.coordenador_id = v_user_id)
    OR
    (p.teacher_id = v_user_id)
    OR
    (pa.student_id IN (SELECT student_id FROM get_user_minor_students(v_user_id)))
  ORDER BY r.created_at DESC;
END;
$$;

-- FASE 3: Simplificar políticas RLS de pei_disciplines e rais

-- pei_disciplines
DROP POLICY IF EXISTS "Coordenador vê disciplinas PEI do curso" ON pei_disciplines;
DROP POLICY IF EXISTS "Professor vê disciplinas que leciona" ON pei_disciplines;
DROP POLICY IF EXISTS "Estudante vê disciplinas do próprio PEI" ON pei_disciplines;
DROP POLICY IF EXISTS "Responsável vê disciplinas PEI de menores" ON pei_disciplines;
DROP POLICY IF EXISTS "Admin vê todas disciplinas PEI" ON pei_disciplines;
DROP POLICY IF EXISTS "Usuários autorizados podem ver disciplinas PEI" ON pei_disciplines;

CREATE OR REPLACE FUNCTION can_view_pei_discipline(p_user_id uuid, p_pei_discipline_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin((SELECT email FROM users WHERE id = p_user_id))
    OR
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE pd.id = p_pei_discipline_id AND c.coordenador_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pd.id = p_pei_discipline_id AND ud.user_id = p_user_id AND ud.active = true
    )
    OR
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pd.id = p_pei_discipline_id 
        AND (
          pa.student_id = p_user_id 
          OR pa.student_id IN (SELECT student_id FROM get_user_minor_students(p_user_id))
        )
    );
$$;

CREATE POLICY "Usuário pode ver disciplina PEI autorizada"
ON pei_disciplines FOR SELECT
USING (can_view_pei_discipline(get_current_user_id(), id));

-- rais
DROP POLICY IF EXISTS "Coordenador vê RAIs do curso" ON rais;
DROP POLICY IF EXISTS "Professor vê próprios RAIs" ON rais;
DROP POLICY IF EXISTS "Responsável vê RAIs de menores" ON rais;
DROP POLICY IF EXISTS "Admin vê todos RAIs" ON rais;
DROP POLICY IF EXISTS "Usuários autorizados podem ver RAIs" ON rais;

CREATE OR REPLACE FUNCTION can_view_rai(p_user_id uuid, p_rai_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin((SELECT email FROM users WHERE id = p_user_id))
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      WHERE r.id = p_rai_id AND p.teacher_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE r.id = p_rai_id AND c.coordenador_id = p_user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE r.id = p_rai_id 
        AND pa.student_id IN (SELECT student_id FROM get_user_minor_students(p_user_id))
    );
$$;

CREATE POLICY "Usuário pode ver RAI autorizado"
ON rais FOR SELECT
USING (can_view_rai(get_current_user_id(), id));