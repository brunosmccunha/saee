-- =====================================================
-- CORREÇÃO: Remover Security Definer Views
-- =====================================================

-- Substituir views por funções SECURITY DEFINER já foi feito para pea_editing_data
-- Agora vamos fazer o mesmo para rai_editing_data

-- 1. Criar função segura para rai_editing_data
CREATE OR REPLACE FUNCTION get_rai_editing_data_secure(p_rai_id uuid DEFAULT NULL)
RETURNS TABLE (
  rai_id uuid,
  pea_id uuid,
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
    r.id AS rai_id,
    r.pea_id,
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
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees paee ON paee.id = pei.paee_id
  JOIN users u ON u.id = paee.student_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  WHERE 
    (p_rai_id IS NULL OR r.id = p_rai_id)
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

-- 2. Remover as views antigas (que causam o erro de Security Definer)
DROP VIEW IF EXISTS pea_editing_data CASCADE;
DROP VIEW IF EXISTS rai_editing_data CASCADE;