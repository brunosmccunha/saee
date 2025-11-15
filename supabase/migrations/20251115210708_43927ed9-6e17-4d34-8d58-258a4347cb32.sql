-- Remover e recriar get_rai_for_export com verificação de admin de grupo
DROP FUNCTION IF EXISTS public.get_rai_for_export(uuid);

CREATE FUNCTION public.get_rai_for_export(p_rai_id UUID)
RETURNS TABLE(
  rai_id UUID,
  rai_status TEXT,
  rai_prazo_conclusao TIMESTAMP WITH TIME ZONE,
  rai_periodicidade_avaliacao TEXT,
  rai_dias_aviso_antecipado INTEGER,
  rai_created_at TIMESTAMP WITH TIME ZONE,
  rai_updated_at TIMESTAMP WITH TIME ZONE,
  pea_id UUID,
  pea_status TEXT,
  pea_prazo_conclusao TIMESTAMP WITH TIME ZONE,
  teacher_id UUID,
  teacher_name TEXT,
  teacher_email TEXT,
  discipline_id UUID,
  discipline_name TEXT,
  pei_id UUID,
  pei_status TEXT,
  course_id UUID,
  course_name TEXT,
  course_period_id UUID,
  period_number INTEGER,
  period_type TEXT,
  school_year INTEGER,
  school_semester TEXT,
  turno TEXT,
  paee_id UUID,
  student_id UUID,
  student_name TEXT,
  student_identifier TEXT,
  rai_modules JSONB
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_teacher_id uuid;
  v_is_admin boolean;
  v_group_id uuid;
BEGIN
  -- Obter informações do usuário
  v_user_id := auth.uid();
  SELECT email INTO v_user_email FROM auth.users WHERE id = v_user_id;
  
  -- Verificar se é admin do sistema
  v_is_admin := is_system_admin(v_user_email);
  
  -- Buscar teacher_id e group_id do RAI
  SELECT pea.teacher_id, pa.group_id 
  INTO v_teacher_id, v_group_id
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE r.id = p_rai_id;
  
  -- Verificar permissão (incluindo admin de grupo)
  IF NOT (
    v_is_admin 
    OR v_user_id = v_teacher_id 
    OR user_is_rai_teacher(v_user_email, p_rai_id)
    OR user_is_group_admin(v_user_id, v_group_id)
  ) THEN
    RAISE EXCEPTION 'Acesso negado: você não tem permissão para exportar este RAI';
  END IF;
  
  -- Buscar dados completos do RAI
  RETURN QUERY
  SELECT 
    r.id,
    r.status,
    r.prazo_conclusao,
    r.periodicidade_avaliacao,
    r.dias_aviso_antecipado,
    r.created_at,
    r.updated_at,
    pea.id,
    pea.status,
    pea.prazo_conclusao,
    pea.teacher_id,
    teacher.name,
    teacher.email,
    d.id,
    d.name,
    pei.id,
    pei.status,
    c.id,
    c.name,
    pei.course_period_id,
    cp.period_number,
    cp.period_type,
    pei.school_year,
    pei.school_semester,
    pei.turno,
    pa.id,
    pa.student_id,
    student.name,
    student.identifier,
    (
      SELECT jsonb_agg(
        jsonb_build_object(
          'module_number', rm.module_number,
          'module_data', rm.module_data,
          'completed', rm.completed
        ) ORDER BY rm.module_number
      )
      FROM rai_modules rm
      WHERE rm.rai_id = r.id
    )
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users student ON student.id = pa.student_id
  JOIN users teacher ON teacher.id = pea.teacher_id
  JOIN courses c ON c.id = pei.course_id
  LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
  WHERE r.id = p_rai_id;
END;
$$;