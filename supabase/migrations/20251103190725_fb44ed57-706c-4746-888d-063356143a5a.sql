-- View otimizada para dados de edição do PEA
CREATE OR REPLACE VIEW pea_editing_data AS
SELECT 
  pea.id as pea_id,
  pea.pei_discipline_id,
  pea.pei_updated_at,
  pea.updated_at as pea_updated_at,
  
  -- Dados do PEI
  pei.id as pei_id,
  pei.paee_id,
  pei.turno,
  pei.school_semester,
  pei.school_year,
  
  -- Dados do curso
  c.id as course_id,
  c.name as course_name,
  
  -- Dados do período (pode ser NULL)
  cp.period_number,
  cp.period_type,
  
  -- Dados do estudante
  u.id as student_id,
  u.name as student_name,
  u.identifier as student_identifier

FROM peas pea
INNER JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
INNER JOIN peis pei ON pei.id = pd.pei_id
INNER JOIN paees paee ON paee.id = pei.paee_id
INNER JOIN users u ON u.id = paee.student_id
LEFT JOIN courses c ON c.id = pei.course_id
LEFT JOIN course_periods cp ON cp.id = pei.course_period_id;

-- View otimizada para dados de edição do RAI
CREATE OR REPLACE VIEW rai_editing_data AS
SELECT 
  rai.id as rai_id,
  rai.pea_id,
  
  -- Dados do PEI
  pei.id as pei_id,
  pei.paee_id,
  pei.turno,
  pei.school_semester,
  pei.school_year,
  
  -- Dados do curso
  c.id as course_id,
  c.name as course_name,
  
  -- Dados do período (pode ser NULL)
  cp.period_number,
  cp.period_type,
  
  -- Dados do estudante
  u.id as student_id,
  u.name as student_name,
  u.identifier as student_identifier

FROM rais rai
INNER JOIN peas pea ON pea.id = rai.pea_id
INNER JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
INNER JOIN peis pei ON pei.id = pd.pei_id
INNER JOIN paees paee ON paee.id = pei.paee_id
INNER JOIN users u ON u.id = paee.student_id
LEFT JOIN courses c ON c.id = pei.course_id
LEFT JOIN course_periods cp ON cp.id = pei.course_period_id;

-- RPC para acesso seguro aos dados do PEA
CREATE OR REPLACE FUNCTION get_pea_editing_data(p_pea_id uuid)
RETURNS TABLE (
  pea_id uuid,
  pei_discipline_id uuid,
  pei_updated_at timestamptz,
  pea_updated_at timestamptz,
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
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM pea_editing_data WHERE pea_editing_data.pea_id = p_pea_id;
$$;

-- RPC para acesso seguro aos dados do RAI
CREATE OR REPLACE FUNCTION get_rai_editing_data(p_rai_id uuid)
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
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM rai_editing_data WHERE rai_editing_data.rai_id = p_rai_id;
$$;