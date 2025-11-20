-- Corrigir função get_pea_editing_data_secure para retornar objeto único (não array)
-- Isso corrigirá automaticamente o types.ts gerado

DROP FUNCTION IF EXISTS public.get_pea_editing_data_secure(uuid);

CREATE OR REPLACE FUNCTION public.get_pea_editing_data_secure(p_pea_id uuid)
RETURNS TABLE (
  pea_id uuid,
  pea_updated_at timestamptz,
  pei_id uuid,
  pei_updated_at timestamptz,
  pei_discipline_id uuid,
  paee_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_id uuid,
  course_name text,
  period_number int,
  period_type text,
  turno text,
  school_year int,
  school_semester text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  -- Verificar se o usuário tem permissão para visualizar este PEA
  IF NOT user_can_view_pea(p_pea_id) THEN
    RAISE EXCEPTION 'Acesso negado ao PEA';
  END IF;

  RETURN QUERY
  SELECT 
    pea.id AS pea_id,
    pea.updated_at AS pea_updated_at,
    pei.id AS pei_id,
    pei.updated_at AS pei_updated_at,
    pd.id AS pei_discipline_id,
    paee.id AS paee_id,
    student.id AS student_id,
    student.name AS student_name,
    student.identifier AS student_identifier,
    c.id AS course_id,
    c.name AS course_name,
    cp.period_number,
    cp.period_type,
    cs.turno[1] AS turno,
    EXTRACT(YEAR FROM pea.created_at)::int AS school_year,
    CASE 
      WHEN EXTRACT(MONTH FROM pea.created_at) <= 6 THEN '1'
      ELSE '2'
    END AS school_semester
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees paee ON paee.id = pei.paee_id
  JOIN users student ON student.id = paee.student_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN course_disciplines cd ON cd.discipline_id = d.id
  JOIN course_periods cp ON cp.id = cd.course_period_id
  JOIN courses c ON c.id = cp.course_id
  LEFT JOIN course_semesters cs ON cs.course_year_id = cp.id
  WHERE pea.id = p_pea_id
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_pea_editing_data_secure(uuid) TO authenticated;