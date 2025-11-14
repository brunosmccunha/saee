-- ========================================
-- CORREÇÃO: get_deadline_alerts_enriched com LEFT JOINs simplificados
-- ========================================

-- Primeiro: DROP da função existente
DROP FUNCTION IF EXISTS public.get_deadline_alerts_enriched();

-- Recriar função com lógica simplificada
CREATE OR REPLACE FUNCTION public.get_deadline_alerts_enriched()
RETURNS TABLE (
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento timestamp with time zone,
  status text,
  responsavel_id uuid,
  coordenador_id uuid,
  dias_ate_vencimento integer,
  criado_em timestamp with time zone,
  atualizado_em timestamp with time zone,
  estudante_nome text,
  estudante_identifier text,
  curso_nome text,
  disciplina_nome text,
  responsavel_nome text,
  coordenador_nome text,
  periodo text,
  turno text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_user_email text;
  v_is_admin boolean;
BEGIN
  -- Obter user_id e email do usuário autenticado
  SELECT id, email INTO v_user_id, v_user_email
  FROM public.users
  WHERE id = auth.uid();

  -- Se não encontrou usuário, retornar vazio
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;

  -- Verificar se é admin do sistema
  v_is_admin := public.is_system_admin(v_user_email);

  -- Retornar alertas enriquecidos com LEFT JOINs
  RETURN QUERY
  SELECT 
    da.id,
    da.tipo::text,
    da.registro_id,
    da.prazo_vencimento,
    da.status::text,
    da.responsavel_id,
    da.coordenador_id,
    da.dias_ate_vencimento,
    da.criado_em,
    da.atualizado_em,
    -- Dados do estudante
    u_student.name AS estudante_nome,
    u_student.identifier AS estudante_identifier,
    -- Dados do curso
    c.name AS curso_nome,
    -- Dados da disciplina
    d.name AS disciplina_nome,
    -- Dados do responsável
    u_resp.name AS responsavel_nome,
    -- Dados do coordenador
    u_coord.name AS coordenador_nome,
    -- Período e turno
    CASE 
      WHEN cp.period_type = 'semestral' THEN cp.period_number::text || 'º Semestre'
      WHEN cp.period_type = 'anual' THEN cp.period_number::text || 'º Ano'
      ELSE cp.period_number::text
    END AS periodo,
    peis.turno::text
  FROM public.deadline_alerts da
  -- JOIN para PEIs (quando tipo = 'PEI')
  LEFT JOIN public.peis ON da.tipo = 'PEI' AND da.registro_id = peis.id
  LEFT JOIN public.paees paee_pei ON peis.paee_id = paee_pei.id
  LEFT JOIN public.users u_student_pei ON paee_pei.student_id = u_student_pei.id
  LEFT JOIN public.courses c_pei ON peis.course_id = c_pei.id
  LEFT JOIN public.course_periods cp ON peis.course_period_id = cp.id
  
  -- JOIN para PEAs (quando tipo = 'PEA')
  LEFT JOIN public.peas ON da.tipo = 'PEA' AND da.registro_id = peas.id
  LEFT JOIN public.pei_disciplines pei_disc ON peas.pei_discipline_id = pei_disc.id
  LEFT JOIN public.peis pei_pea ON pei_disc.pei_id = pei_pea.id
  LEFT JOIN public.paees paee_pea ON pei_pea.paee_id = paee_pea.id
  LEFT JOIN public.users u_student_pea ON paee_pea.student_id = u_student_pea.id
  LEFT JOIN public.disciplines d_pea ON pei_disc.discipline_id = d_pea.id
  LEFT JOIN public.courses c_pea ON pei_pea.course_id = c_pea.id
  
  -- JOIN para RAIs (quando tipo = 'RAI')
  LEFT JOIN public.rais ON da.tipo = 'RAI' AND da.registro_id = rais.id
  LEFT JOIN public.peas pea_rai ON rais.pea_id = pea_rai.id
  LEFT JOIN public.pei_disciplines pei_disc_rai ON pea_rai.pei_discipline_id = pei_disc_rai.id
  LEFT JOIN public.peis pei_rai ON pei_disc_rai.pei_id = pei_rai.id
  LEFT JOIN public.paees paee_rai ON pei_rai.paee_id = paee_rai.id
  LEFT JOIN public.users u_student_rai ON paee_rai.student_id = u_student_rai.id
  LEFT JOIN public.disciplines d_rai ON pei_disc_rai.discipline_id = d_rai.id
  LEFT JOIN public.courses c_rai ON pei_rai.course_id = c_rai.id
  
  -- JOINs unificados (COALESCE para pegar o primeiro valor não-nulo)
  LEFT JOIN public.users u_student ON u_student.id = COALESCE(u_student_pei.id, u_student_pea.id, u_student_rai.id)
  LEFT JOIN public.courses c ON c.id = COALESCE(c_pei.id, c_pea.id, c_rai.id)
  LEFT JOIN public.disciplines d ON d.id = COALESCE(d_pea.id, d_rai.id)
  
  -- JOIN para responsável e coordenador
  LEFT JOIN public.users u_resp ON da.responsavel_id = u_resp.id
  LEFT JOIN public.users u_coord ON da.coordenador_id = u_coord.id
  
  WHERE
    -- Filtro de permissão: admin vê tudo, usuário vê apenas seus alertas
    (v_is_admin OR da.responsavel_id = v_user_id OR da.coordenador_id = v_user_id);
END;
$$;

-- ========================================
-- VERIFICAR E CRIAR RLS POLICIES FALTANTES
-- ========================================

-- Policy para users: deny_anonymous_access
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'users' 
    AND policyname = 'deny_anonymous_access'
  ) THEN
    CREATE POLICY deny_anonymous_access ON public.users
      FOR ALL
      TO anon
      USING (false)
      WITH CHECK (false);
  END IF;
END $$;

-- Policy para paees: deny_anonymous_paee_access
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'paees' 
    AND policyname = 'deny_anonymous_paee_access'
  ) THEN
    CREATE POLICY deny_anonymous_paee_access ON public.paees
      FOR ALL
      TO anon
      USING (false)
      WITH CHECK (false);
  END IF;
END $$;

-- Policy para paee_authorization_history: deny_anonymous_edit_history
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'paee_authorization_history' 
    AND policyname = 'deny_anonymous_edit_history'
  ) THEN
    -- Primeiro habilitar RLS se não estiver habilitado
    ALTER TABLE public.paee_authorization_history ENABLE ROW LEVEL SECURITY;
    
    -- Criar policy
    CREATE POLICY deny_anonymous_edit_history ON public.paee_authorization_history
      FOR ALL
      TO anon
      USING (false)
      WITH CHECK (false);
  END IF;
END $$;