-- Corrigir get_rai_for_export para incluir filtros RLS
CREATE OR REPLACE FUNCTION public.get_rai_for_export(p_rai_id uuid)
RETURNS TABLE(
  rai_id uuid,
  rai_status text,
  rai_prazo_conclusao date,
  rai_periodicidade_avaliacao text,
  rai_created_at timestamp with time zone,
  rai_updated_at timestamp with time zone,
  rai_created_by uuid,
  rai_creator_name text,
  rai_creator_email text,
  pea_id uuid,
  pea_status text,
  pea_teacher_id uuid,
  teacher_name text,
  teacher_email text,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  pei_school_year integer,
  pei_school_semester text,
  student_id uuid,
  student_name text,
  student_identifier text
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
  -- Buscar usuário atual
  v_user_email := (auth.jwt() ->> 'email');
  SELECT id INTO v_user_id FROM users WHERE email = v_user_email;
  
  -- Verificar se é admin
  v_is_admin := is_system_admin(v_user_email);
  
  RETURN QUERY
  SELECT 
    r.id as rai_id,
    r.status as rai_status,
    r.prazo_conclusao as rai_prazo_conclusao,
    r.periodicidade_avaliacao as rai_periodicidade_avaliacao,
    r.created_at as rai_created_at,
    r.updated_at as rai_updated_at,
    r.created_by as rai_created_by,
    creator.name as rai_creator_name,
    creator.email as rai_creator_email,
    p.id as pea_id,
    p.status as pea_status,
    p.teacher_id as pea_teacher_id,
    t.name as teacher_name,
    t.email as teacher_email,
    d.id as discipline_id,
    d.name as discipline_name,
    pei.id as pei_id,
    pei.school_year as pei_school_year,
    pei.school_semester as pei_school_semester,
    u.id as student_id,
    u.name as student_name,
    ub.identifier as student_identifier
  FROM rais r
  LEFT JOIN users creator ON creator.id = r.created_by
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
    r.id = p_rai_id
    AND (
      -- Admin vê tudo
      v_is_admin = true
      OR
      -- Coordenador vê apenas RAIs do seu curso
      (c.coordenador_id = v_user_id)
      OR
      -- Professor vê seus próprios RAIs
      (p.teacher_id = v_user_id)
      OR
      -- Responsável vê RAIs dos menores
      (pa.student_id IN (SELECT student_id FROM get_user_minor_students(v_user_id)))
    )
  LIMIT 1;
END;
$$;