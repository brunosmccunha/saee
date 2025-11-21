-- Função para buscar PEAs por PAEE ID
CREATE OR REPLACE FUNCTION get_peas_by_paee_id(p_paee_id UUID)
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
  course_name TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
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
    u.id AS teacher_id,
    u.name AS teacher_name,
    u.email AS teacher_email,
    d.id AS discipline_id,
    d.name AS discipline_name,
    pei.id AS pei_id,
    c.id AS course_id,
    c.name AS course_name
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  LEFT JOIN users u ON u.id = pea.teacher_id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN courses c ON c.id = pei.course_id
  WHERE pei.paee_id = p_paee_id
  ORDER BY d.name;
END;
$$;

-- Função para buscar RAIs por PAEE ID
CREATE OR REPLACE FUNCTION get_rais_by_paee_id(p_paee_id UUID)
RETURNS TABLE (
  rai_id UUID,
  rai_status TEXT,
  rai_pea_id UUID,
  rai_prazo_conclusao DATE,
  rai_created_at TIMESTAMPTZ,
  pea_pei_discipline_id UUID,
  teacher_id UUID,
  teacher_name TEXT,
  teacher_email TEXT,
  discipline_id UUID,
  discipline_name TEXT,
  pei_id UUID,
  course_name TEXT
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    rai.id AS rai_id,
    rai.status AS rai_status,
    rai.pea_id AS rai_pea_id,
    rai.prazo_conclusao AS rai_prazo_conclusao,
    rai.created_at AS rai_created_at,
    pea.pei_discipline_id AS pea_pei_discipline_id,
    u.id AS teacher_id,
    u.name AS teacher_name,
    u.email AS teacher_email,
    d.id AS discipline_id,
    d.name AS discipline_name,
    pei.id AS pei_id,
    c.name AS course_name
  FROM rais rai
  JOIN peas pea ON pea.id = rai.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  LEFT JOIN users u ON u.id = pea.teacher_id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN courses c ON c.id = pei.course_id
  WHERE pei.paee_id = p_paee_id
  ORDER BY d.name;
END;
$$;

GRANT EXECUTE ON FUNCTION get_peas_by_paee_id(UUID) TO authenticated;
GRANT EXECUTE ON FUNCTION get_rais_by_paee_id(UUID) TO authenticated;