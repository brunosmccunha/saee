-- Criar função SECURITY DEFINER para acessar rai_full_data
-- Contorna a limitação de RLS em materialized views
CREATE OR REPLACE FUNCTION get_rai_full_data_by_id(p_rai_id uuid)
RETURNS TABLE (
  rai_id uuid,
  pea_id uuid,
  rai_status text,
  prazo_conclusao date,
  rai_created_at timestamp with time zone,
  pea_id_full uuid,
  teacher_id uuid,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  school_year integer,
  school_semester text,
  turno text,
  course_id uuid,
  course_period_id uuid,
  paee_id uuid,
  course_name text,
  period_number integer,
  period_type text,
  student_id uuid,
  student_name text,
  student_identifier text,
  teacher_name text,
  teacher_email text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM rai_full_data WHERE rai_full_data.rai_id = p_rai_id LIMIT 1;
$$;