-- ========================================
-- MIGRATION: Adicionar school_year e school_semester aos RPCs
-- Data: 2025-11-22
-- Objetivo: Incluir ano letivo nos dados de PEAs e RAIs
-- ========================================

-- Drop e recriar get_peas_by_paee_id com novos campos
DROP FUNCTION IF EXISTS get_peas_by_paee_id(UUID);

CREATE FUNCTION get_peas_by_paee_id(p_paee_id UUID)
RETURNS TABLE (
  pea_id UUID,
  pea_status TEXT,
  pea_teacher_id UUID,
  pea_pei_discipline_id UUID,
  pea_created_at TIMESTAMPTZ,
  pea_updated_at TIMESTAMPTZ,
  pea_periodicidade_avaliacao TEXT,
  pea_prazo_conclusao DATE,
  teacher_id UUID,
  teacher_name TEXT,
  teacher_email TEXT,
  discipline_id UUID,
  discipline_name TEXT,
  pei_id UUID,
  course_id UUID,
  course_name TEXT,
  school_year INTEGER,
  school_semester TEXT
)
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pea.id AS pea_id,
    pea.status AS pea_status,
    pea.teacher_id AS pea_teacher_id,
    pea.pei_discipline_id AS pea_pei_discipline_id,
    pea.created_at AS pea_created_at,
    pea.updated_at AS pea_updated_at,
    pea.periodicidade_avaliacao AS pea_periodicidade_avaliacao,
    pea.prazo_conclusao AS pea_prazo_conclusao,
    t.id AS teacher_id,
    t.name AS teacher_name,
    t.email AS teacher_email,
    d.id AS discipline_id,
    d.name AS discipline_name,
    pei.id AS pei_id,
    c.id AS course_id,
    c.name AS course_name,
    pei.school_year AS school_year,
    pei.school_semester AS school_semester
  FROM peas pea
  INNER JOIN pei_disciplines pd ON pea.pei_discipline_id = pd.id
  INNER JOIN peis pei ON pd.pei_id = pei.id
  LEFT JOIN disciplines d ON pd.discipline_id = d.id
  LEFT JOIN users t ON pea.teacher_id = t.id
  LEFT JOIN courses c ON pei.course_id = c.id
  WHERE pei.paee_id = p_paee_id;
END;
$$;

-- Drop e recriar get_rais_by_paee_id com novos campos
DROP FUNCTION IF EXISTS get_rais_by_paee_id(UUID);

CREATE FUNCTION get_rais_by_paee_id(p_paee_id UUID)
RETURNS TABLE (
  rai_id UUID,
  rai_status TEXT,
  rai_pea_id UUID,
  rai_prazo_conclusao DATE,
  rai_created_at TIMESTAMPTZ,
  teacher_id UUID,
  teacher_name TEXT,
  teacher_email TEXT,
  pea_pei_discipline_id UUID,
  discipline_id UUID,
  discipline_name TEXT,
  pei_id UUID,
  course_name TEXT,
  school_year INTEGER,
  school_semester TEXT
)
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    rai.id AS rai_id,
    rai.status AS rai_status,
    rai.pea_id AS rai_pea_id,
    rai.prazo_conclusao AS rai_prazo_conclusao,
    rai.created_at AS rai_created_at,
    t.id AS teacher_id,
    t.name AS teacher_name,
    t.email AS teacher_email,
    pea.pei_discipline_id AS pea_pei_discipline_id,
    d.id AS discipline_id,
    d.name AS discipline_name,
    pei.id AS pei_id,
    c.name AS course_name,
    pei.school_year AS school_year,
    pei.school_semester AS school_semester
  FROM rais rai
  INNER JOIN peas pea ON rai.pea_id = pea.id
  INNER JOIN pei_disciplines pd ON pea.pei_discipline_id = pd.id
  INNER JOIN peis pei ON pd.pei_id = pei.id
  LEFT JOIN disciplines d ON pd.discipline_id = d.id
  LEFT JOIN users t ON pea.teacher_id = t.id
  LEFT JOIN courses c ON pei.course_id = c.id
  WHERE pei.paee_id = p_paee_id;
END;
$$;