-- ========================================
-- PLANO DE CORREÇÃO COMPLETO - TODAS AS FASES
-- ========================================

-- ========================================
-- FASE 1: CORRIGIR ERROS DE SEGURANÇA
-- ========================================

-- RLS Policy para users: bloquear acesso anônimo
CREATE POLICY "deny_anonymous_access" ON public.users
  FOR ALL
  USING (auth.uid() IS NOT NULL);

-- RLS Policy para paees: bloquear acesso anônimo
CREATE POLICY "deny_anonymous_paee_access" ON public.paees
  FOR ALL
  USING (auth.uid() IS NOT NULL);

-- RLS Policy para module_edit_history: bloquear acesso anônimo
CREATE POLICY "deny_anonymous_edit_history" ON public.module_edit_history
  FOR ALL
  USING (auth.uid() IS NOT NULL);

-- ========================================
-- FASE 2: CORRIGIR get_peis_with_relations
-- ========================================

-- DROP da função antiga
DROP FUNCTION IF EXISTS public.get_peis_with_relations(uuid);

-- Recriar com assinatura correta
CREATE FUNCTION public.get_peis_with_relations(p_paee_id uuid DEFAULT NULL::uuid)
RETURNS TABLE(
  id uuid,
  paee_id uuid,
  coordinator_id uuid,
  coordinator_name text,
  coordinator_email text,
  course_id uuid,
  course_name text,
  course_period_id uuid,
  period_number integer,
  period_type text,
  turno text,
  school_semester text,
  school_year integer,
  bond_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text,
  periodicidade_avaliacao text,
  proxima_avaliacao_em date,
  dias_aviso_antecipado integer,
  status text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  -- Campos para disciplines
  pei_discipline_id uuid,
  discipline_id uuid,
  discipline_name text,
  needs_adaptation boolean,
  pea_id uuid,
  pea_status text,
  pea_teacher_id uuid
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  v_is_admin := is_system_admin(get_current_user_email());
  
  RETURN QUERY
  SELECT 
    p.id,
    p.paee_id,
    p.coordinator_id,
    coordinator.name as coordinator_name,
    coordinator.email as coordinator_email,
    p.course_id,
    c.name as course_name,
    p.course_period_id,
    cp.period_number,
    cp.period_type,
    p.turno,
    p.school_semester,
    p.school_year,
    p.bond_id,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    p.periodicidade_avaliacao,
    p.proxima_avaliacao_em,
    p.dias_aviso_antecipado,
    p.status,
    p.created_at,
    p.updated_at,
    -- Campos para disciplines
    pd.id as pei_discipline_id,
    d.id as discipline_id,
    d.name as discipline_name,
    pd.needs_adaptation,
    pea.id as pea_id,
    pea.status as pea_status,
    pea.teacher_id as pea_teacher_id
  FROM peis p
  LEFT JOIN users coordinator ON coordinator.id = p.coordinator_id
  LEFT JOIN courses c ON c.id = p.course_id
  LEFT JOIN course_periods cp ON cp.id = p.course_period_id
  LEFT JOIN paees pa ON pa.id = p.paee_id
  LEFT JOIN users student ON student.id = pa.student_id
  LEFT JOIN pei_disciplines pd ON pd.pei_id = p.id
  LEFT JOIN disciplines d ON d.id = pd.discipline_id
  LEFT JOIN peas pea ON pea.pei_discipline_id = pd.id
  WHERE 
    (p_paee_id IS NULL OR p.paee_id = p_paee_id)
    AND (
      v_is_admin = TRUE
      OR p.coordinator_id = v_user_id
      OR p.course_id IN (
        SELECT c_sub.id FROM courses c_sub WHERE c_sub.coordenador_id = v_user_id
      )
      OR student.id = v_user_id
      OR student.responsible_id = v_user_id
      OR EXISTS (
        SELECT 1 FROM paees paee_check
        WHERE paee_check.id = p.paee_id
          AND user_is_group_admin(v_user_id, paee_check.group_id) = TRUE
      )
    )
  ORDER BY p.created_at DESC;
END;
$$;

-- ========================================
-- FASE 3: CORRIGIR get_peas_with_relations
-- ========================================

DROP FUNCTION IF EXISTS public.get_peas_with_relations();

CREATE FUNCTION public.get_peas_with_relations()
RETURNS TABLE(
  pea_id uuid,
  pea_status text,
  pea_created_at timestamp with time zone,
  pea_updated_at timestamp with time zone,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  paee_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_id uuid,
  course_name text,
  school_year integer,
  school_semester text,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  v_is_admin := is_system_admin(get_current_user_email());
  
  RETURN QUERY
  SELECT 
    pea.id as pea_id,
    pea.status as pea_status,
    pea.created_at as pea_created_at,
    pea.updated_at as pea_updated_at,
    teacher.id as teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    disc.id as discipline_id,
    disc.name as discipline_name,
    pei.id as pei_id,
    pa.id as paee_id,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    c.id as course_id,
    c.name as course_name,
    pei.school_year,
    pei.school_semester,
    pea.periodicidade_avaliacao,
    pea.prazo_conclusao,
    pea.dias_aviso_antecipado
  FROM peas pea
  JOIN users teacher ON teacher.id = pea.teacher_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN disciplines disc ON disc.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users student ON student.id = pa.student_id
  JOIN courses c ON c.id = pei.course_id
  WHERE 
    v_is_admin = TRUE
    OR pea.teacher_id = v_user_id
    OR pei.coordinator_id = v_user_id
    OR student.id = v_user_id
    OR student.responsible_id = v_user_id
    OR user_is_group_admin(v_user_id, pa.group_id) = TRUE
  ORDER BY pea.created_at DESC;
END;
$$;

-- ========================================
-- FASE 3: CORRIGIR get_rais_with_relations (sobreescrever a duplicada)
-- ========================================

DROP FUNCTION IF EXISTS public.get_rais_with_relations();

CREATE FUNCTION public.get_rais_with_relations()
RETURNS TABLE(
  rai_id uuid,
  rai_status text,
  rai_created_at timestamp with time zone,
  rai_updated_at timestamp with time zone,
  pea_id uuid,
  teacher_id uuid,
  teacher_name text,
  teacher_email text,
  discipline_id uuid,
  discipline_name text,
  pei_id uuid,
  paee_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_id uuid,
  course_name text,
  school_year integer,
  school_semester text,
  periodicidade_avaliacao text,
  prazo_conclusao date,
  dias_aviso_antecipado integer
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_id := auth.uid();
  v_is_admin := is_system_admin(get_current_user_email());
  
  RETURN QUERY
  SELECT 
    rai.id as rai_id,
    rai.status as rai_status,
    rai.created_at as rai_created_at,
    rai.updated_at as rai_updated_at,
    pea.id as pea_id,
    teacher.id as teacher_id,
    teacher.name as teacher_name,
    teacher.email as teacher_email,
    disc.id as discipline_id,
    disc.name as discipline_name,
    pei.id as pei_id,
    pa.id as paee_id,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    c.id as course_id,
    c.name as course_name,
    pei.school_year,
    pei.school_semester,
    rai.periodicidade_avaliacao,
    rai.prazo_conclusao,
    rai.dias_aviso_antecipado
  FROM rais rai
  JOIN peas pea ON pea.id = rai.pea_id
  JOIN users teacher ON teacher.id = pea.teacher_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN disciplines disc ON disc.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users student ON student.id = pa.student_id
  JOIN courses c ON c.id = pei.course_id
  WHERE 
    v_is_admin = TRUE
    OR pea.teacher_id = v_user_id
    OR pei.coordinator_id = v_user_id
    OR student.id = v_user_id
    OR student.responsible_id = v_user_id
    OR user_is_group_admin(v_user_id, pa.group_id) = TRUE
  ORDER BY rai.created_at DESC;
END;
$$;

-- ========================================
-- FASE 4: POPULAR deadline_alerts
-- ========================================

CREATE OR REPLACE FUNCTION public.refresh_deadline_alerts()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  DELETE FROM deadline_alerts;
  
  INSERT INTO deadline_alerts (tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id, dias_ate_vencimento)
  SELECT 'PEI', p.id, p.proxima_avaliacao_em, p.coordinator_id, p.coordinator_id, p.proxima_avaliacao_em - CURRENT_DATE
  FROM peis p
  WHERE p.proxima_avaliacao_em IS NOT NULL AND p.status != 'Arquivado';
  
  INSERT INTO deadline_alerts (tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id, dias_ate_vencimento)
  SELECT 'PEA', pea.id, pea.prazo_conclusao, pea.teacher_id, pei.coordinator_id, pea.prazo_conclusao - CURRENT_DATE
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  WHERE pea.prazo_conclusao IS NOT NULL AND pea.status != 'Arquivado';
  
  INSERT INTO deadline_alerts (tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id, dias_ate_vencimento)
  SELECT 'RAI', rai.id, rai.prazo_conclusao, pea.teacher_id, pei.coordinator_id, rai.prazo_conclusao - CURRENT_DATE
  FROM rais rai
  JOIN peas pea ON pea.id = rai.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  WHERE rai.prazo_conclusao IS NOT NULL AND rai.status != 'Arquivado';
END;
$$;

-- Executar refresh
SELECT refresh_deadline_alerts();