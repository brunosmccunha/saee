-- Criar função RPC para buscar dados completos do PEA
-- Esta função usa SECURITY DEFINER para bypassar RLS e retornar todos os dados
-- Similar à função get_rai_full_data_by_id já existente

CREATE OR REPLACE FUNCTION public.get_pea_full_data_by_id(p_pea_id uuid)
RETURNS TABLE(
  pea_id uuid,
  pea_status text,
  pea_created_at timestamp with time zone,
  pea_updated_at timestamp with time zone,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  school_year integer,
  school_semester text,
  turno text,
  course_id uuid,
  course_name text,
  course_period_id uuid,
  period_number integer,
  period_type text,
  paee_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se o usuário tem permissão para visualizar o PEA
  IF NOT user_can_view_pea(p_pea_id) THEN
    RETURN;
  END IF;

  RETURN QUERY
  SELECT 
    p.id as pea_id,
    p.status as pea_status,
    p.created_at as pea_created_at,
    p.updated_at as pea_updated_at,
    p.periodicidade_avaliacao,
    p.prazo_conclusao,
    p.dias_aviso_antecipado,
    p.teacher_id,
    t.name as teacher_name,
    t.email as teacher_email,
    pd.id as pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    pei.id as pei_id,
    pei.school_year,
    pei.school_semester,
    pei.turno,
    c.id as course_id,
    c.name as course_name,
    pei.course_period_id,
    cp.period_number,
    cp.period_type,
    pa.id as paee_id,
    u.id as student_id,
    u.name as student_name,
    u.identifier as student_identifier
  FROM peas p
  LEFT JOIN users t ON t.id = p.teacher_id
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  WHERE p.id = p_pea_id;
END;
$$;

-- Adicionar comentário explicativo
COMMENT ON FUNCTION public.get_pea_full_data_by_id(uuid) IS 
'Retorna dados completos do PEA incluindo estudante, curso, período e turno. 
Usa SECURITY DEFINER para bypassar RLS nas tabelas aninhadas, mas verifica 
permissão através de user_can_view_pea antes de retornar dados.';