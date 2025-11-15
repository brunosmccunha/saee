-- Corrigir get_rai_for_export para permitir que admins de grupo exportem RAIs
DROP FUNCTION IF EXISTS public.get_rai_for_export(UUID);

CREATE FUNCTION public.get_rai_for_export(p_rai_id UUID)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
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
  
  -- Verificar permissão (incluindo admin de grupo - CLAI)
  IF v_is_admin 
     OR v_user_id = v_teacher_id 
     OR user_is_rai_teacher(v_user_email, p_rai_id)
     OR user_is_group_admin(v_user_id, v_group_id)
  THEN
    -- Buscar dados completos do RAI
    SELECT jsonb_build_object(
      'rai_id', r.id,
      'rai_status', r.status,
      'rai_prazo_conclusao', r.prazo_conclusao,
      'rai_periodicidade_avaliacao', r.periodicidade_avaliacao,
      'rai_dias_aviso_antecipado', r.dias_aviso_antecipado,
      'rai_created_at', r.created_at,
      'rai_updated_at', r.updated_at,
      'pea_id', pea.id,
      'pea_status', pea.status,
      'pea_prazo_conclusao', pea.prazo_conclusao,
      'teacher_id', pea.teacher_id,
      'teacher_name', teacher.name,
      'teacher_email', teacher.email,
      'discipline_id', d.id,
      'discipline_name', d.name,
      'pei_id', pei.id,
      'pei_status', pei.status,
      'course_id', c.id,
      'course_name', c.name,
      'course_period_id', pei.course_period_id,
      'period_number', cp.period_number,
      'period_type', cp.period_type,
      'school_year', pei.school_year,
      'school_semester', pei.school_semester,
      'turno', pei.turno,
      'paee_id', pa.id,
      'student_id', pa.student_id,
      'student_name', student.name,
      'student_identifier', student.identifier,
      'rai_modules', (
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
    ) INTO v_result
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
    
    RETURN v_result;
  ELSE
    RAISE EXCEPTION 'Acesso negado: você não tem permissão para exportar este RAI';
  END IF;
END;
$$;