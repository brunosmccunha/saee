-- Remover função duplicada e corrigir get_rais_with_relations
-- Problema: Duas versões conflitantes causavam "function is not unique"
-- Solução: Manter apenas versão sem parâmetros com todos os campos necessários

-- Dropar versão antiga com parâmetro
DROP FUNCTION IF EXISTS get_rais_with_relations(uuid);

-- Dropar versão sem parâmetro para recriar completa
DROP FUNCTION IF EXISTS get_rais_with_relations();

-- Recriar função sem parâmetros com TODOS os campos necessários
CREATE OR REPLACE FUNCTION get_rais_with_relations()
RETURNS TABLE (
  rai_id uuid,
  rai_status text,
  rai_created_at timestamptz,
  rai_updated_at timestamptz,
  pea_id uuid,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  pei_id uuid,
  school_year integer,
  school_semester text,
  student_id uuid,
  student_name text,
  student_identifier text,
  periodicidade_avaliacao text,
  prazo_conclusao timestamptz,
  dias_aviso_antecipado integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    r.id AS rai_id,
    r.status AS rai_status,
    r.created_at AS rai_created_at,
    r.updated_at AS rai_updated_at,
    r.pea_id,
    pea.pei_discipline_id,
    d.id AS discipline_id,
    d.name AS discipline_name,
    u_teacher.id AS teacher_id,
    u_teacher.name AS teacher_name,
    u_teacher.email AS teacher_email,
    pei.id AS pei_id,
    pei.school_year,
    pei.school_semester,
    u_student.id AS student_id,
    u_student.name AS student_name,
    u_student.identifier AS student_identifier,
    r.periodicidade_avaliacao,
    r.prazo_conclusao,
    r.dias_aviso_antecipado
  FROM rais r
  LEFT JOIN peas pea ON pea.id = r.pea_id
  LEFT JOIN users u_teacher ON u_teacher.id = pea.teacher_id
  LEFT JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN peis pei ON pei.id = pd.pei_id
  LEFT JOIN paees paee ON paee.id = pei.paee_id
  LEFT JOIN users u_student ON u_student.id = paee.student_id
  ORDER BY r.created_at DESC;
END;
$$;

COMMENT ON FUNCTION get_rais_with_relations() IS 'Retorna RAIs com todas as relações necessárias incluindo pei_discipline_id';