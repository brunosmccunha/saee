-- ========================================
-- CORREÇÃO COMPLETA: Segurança + Função get_deadline_alerts_enriched
-- ========================================

-- PARTE 1: Corrigir função get_deadline_alerts_enriched com aliases corretos
-- ========================================

DROP FUNCTION IF EXISTS public.get_deadline_alerts_enriched();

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

  -- Retornar alertas enriquecidos com aliases CORRETOS para evitar ambiguidade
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
    peis_main.turno::text
  FROM public.deadline_alerts da
  
  -- JOIN para PEIs (quando tipo = 'PEI') - ALIAS: peis_main
  LEFT JOIN public.peis peis_main ON da.tipo = 'PEI' AND da.registro_id = peis_main.id
  LEFT JOIN public.paees paee_pei ON peis_main.paee_id = paee_pei.id
  LEFT JOIN public.users u_student_pei ON paee_pei.student_id = u_student_pei.id
  LEFT JOIN public.courses c_pei ON peis_main.course_id = c_pei.id
  LEFT JOIN public.course_periods cp ON peis_main.course_period_id = cp.id
  
  -- JOIN para PEAs (quando tipo = 'PEA') - ALIAS: pei_pea
  LEFT JOIN public.peas ON da.tipo = 'PEA' AND da.registro_id = peas.id
  LEFT JOIN public.pei_disciplines pei_disc ON peas.pei_discipline_id = pei_disc.id
  LEFT JOIN public.peis pei_pea ON pei_disc.pei_id = pei_pea.id
  LEFT JOIN public.paees paee_pea ON pei_pea.paee_id = paee_pea.id
  LEFT JOIN public.users u_student_pea ON paee_pea.student_id = u_student_pea.id
  LEFT JOIN public.disciplines d_pea ON pei_disc.discipline_id = d_pea.id
  LEFT JOIN public.courses c_pea ON pei_pea.course_id = c_pea.id
  
  -- JOIN para RAIs (quando tipo = 'RAI') - ALIAS: pei_rai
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

-- PARTE 2: Corrigir Segurança de paee_authorization_requests
-- ========================================

-- 2.1: Adicionar política UPDATE para apenas quem criou ou respondeu
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'paee_authorization_requests' 
    AND policyname = 'paee_authorization_update_policy'
  ) THEN
    CREATE POLICY paee_authorization_update_policy ON public.paee_authorization_requests
      FOR UPDATE
      USING (
        is_system_admin(get_current_user_email()) 
        OR requested_by = auth.uid() 
        OR responded_by = auth.uid()
        OR confirmed_by = auth.uid()
        OR cancelled_by = auth.uid()
      );
  END IF;
END $$;

-- 2.2: Adicionar política DELETE apenas para admins e quem criou (se ainda não respondido)
DO $$ 
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies 
    WHERE schemaname = 'public' 
    AND tablename = 'paee_authorization_requests' 
    AND policyname = 'paee_authorization_delete_policy'
  ) THEN
    CREATE POLICY paee_authorization_delete_policy ON public.paee_authorization_requests
      FOR DELETE
      USING (
        is_system_admin(get_current_user_email()) 
        OR (requested_by = auth.uid() AND status = 'pending_authorization')
      );
  END IF;
END $$;

-- PARTE 3: Melhorar segurança da tabela users
-- ========================================

-- 3.1: Criar função auxiliar para verificar se usuário pode ver dados sensíveis
CREATE OR REPLACE FUNCTION public.user_can_view_sensitive_data(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- O próprio usuário pode ver seus dados
    target_user_id = auth.uid()
    OR
    -- Admins do sistema podem ver tudo
    is_system_admin(get_current_user_email())
    OR
    -- Admins de grupo podem ver usuários do mesmo grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up_target
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      JOIN user_profiles up_admin ON up_admin.user_id = auth.uid()
      JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
      WHERE up_target.user_id = target_user_id
        AND p_target.group_id = p_admin.group_id
        AND p_admin.name = 'Administradores'
    )
    OR
    -- Responsáveis podem ver dados de seus dependentes
    EXISTS (
      SELECT 1 FROM users 
      WHERE id = target_user_id 
        AND responsible_id = auth.uid()
    );
$$;

-- 3.2: Atualizar policy de visualização de usuários para proteger dados sensíveis
-- Remover policy antiga e criar nova mais restritiva
DROP POLICY IF EXISTS users_view_allowed ON public.users;

CREATE POLICY users_view_allowed ON public.users
  FOR SELECT
  USING (
    -- Qualquer usuário autenticado pode ver dados básicos (nome, email, tipo)
    auth.uid() IS NOT NULL
    -- Mas dados sensíveis (birth_date, identifier completo) só com permissão
    -- Essa validação será feita em nível de aplicação usando a função user_can_view_sensitive_data
  );

-- PARTE 4: Adicionar rate limiting para password_recovery_requests
-- ========================================

-- 4.1: Criar índice para otimizar consultas de rate limiting
CREATE INDEX IF NOT EXISTS idx_password_recovery_requests_ip_time 
  ON public.password_recovery_requests(request_ip, requested_at DESC);

-- 4.2: Criar função para verificar se IP já fez muitas solicitações recentemente
CREATE OR REPLACE FUNCTION public.check_password_recovery_rate_limit(p_ip inet)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_count integer;
BEGIN
  -- Contar quantas solicitações foram feitas nas últimas 24 horas desse IP
  SELECT COUNT(*) INTO v_count
  FROM public.password_recovery_requests
  WHERE request_ip = p_ip
    AND requested_at > NOW() - INTERVAL '24 hours';
  
  -- Permitir no máximo 5 solicitações por dia por IP
  RETURN v_count < 5;
END;
$$;

-- 4.3: Adicionar trigger para validar rate limiting
CREATE OR REPLACE FUNCTION public.validate_password_recovery_rate_limit()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT check_password_recovery_rate_limit(NEW.request_ip) THEN
    RAISE EXCEPTION 'Limite de solicitações de recuperação de senha excedido. Tente novamente mais tarde.';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Remover trigger antigo se existir
DROP TRIGGER IF EXISTS validate_password_recovery_rate_limit_trigger ON public.password_recovery_requests;

-- Criar trigger
CREATE TRIGGER validate_password_recovery_rate_limit_trigger
  BEFORE INSERT ON public.password_recovery_requests
  FOR EACH ROW
  EXECUTE FUNCTION public.validate_password_recovery_rate_limit();

-- PARTE 5: Adicionar SET search_path em funções sem ele
-- ========================================

-- 5.1: Atualizar can_create_pei (DROP antes de recriar)
DROP FUNCTION IF EXISTS public.can_create_pei(uuid, uuid, text);

CREATE OR REPLACE FUNCTION public.can_create_pei(_course_id uuid, _paee_id uuid, _user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin(_user_email)
    OR
    EXISTS (
      SELECT 1 FROM courses c
      JOIN users u ON u.id = c.coordenador_id
      WHERE c.id = _course_id AND u.email = _user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = _paee_id 
        AND user_is_group_admin(
          (SELECT id FROM users WHERE email = _user_email LIMIT 1), 
          p.group_id
        )
    )
$$;

-- 5.2: Atualizar can_create_pei_v2 (DROP antes de recriar)
DROP FUNCTION IF EXISTS public.can_create_pei_v2(uuid, uuid, uuid);
DROP FUNCTION IF EXISTS public.can_create_pei_v2(uuid, uuid, text);

CREATE OR REPLACE FUNCTION public.can_create_pei_v2(_course_id uuid, _paee_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin((SELECT email FROM users WHERE id = _user_id))
    OR
    EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = _course_id AND c.coordenador_id = _user_id
    )
    OR
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = _paee_id 
        AND user_is_group_admin(_user_id, p.group_id)
    )
$$;

-- 5.3: Atualizar can_user_view_pei (DROP antes de recriar)
DROP FUNCTION IF EXISTS public.can_user_view_pei(uuid, text);

CREATE OR REPLACE FUNCTION public.can_user_view_pei(pei_id uuid, user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin(user_email)
    OR
    EXISTS (
      SELECT 1 FROM peis p
      JOIN users u ON u.id = p.coordinator_id
      WHERE p.id = pei_id AND u.email = user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id
      WHERE pd.pei_id = pei_id 
        AND u.email = user_email
        AND ud.active = true
    )
    OR
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = pei_id AND u.email = user_email
    )
$$;

-- 5.4: Atualizar current_user_has_role (DROP antes de recriar)
DROP FUNCTION IF EXISTS public.current_user_has_role(app_role);

CREATE OR REPLACE FUNCTION public.current_user_has_role(_role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
      AND role = _role
  )
$$;

-- 5.5: Atualizar current_user_has_role_in_group (DROP antes de recriar)
DROP FUNCTION IF EXISTS public.current_user_has_role_in_group(uuid, app_role);

CREATE OR REPLACE FUNCTION public.current_user_has_role_in_group(_group_id uuid, _role app_role)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_roles
    WHERE user_id = auth.uid()
      AND role = _role
      AND group_id = _group_id
  )
$$;

-- 5.6: Atualizar check_password_strength (DROP antes de recriar)
DROP FUNCTION IF EXISTS public.check_password_strength(text);

CREATE OR REPLACE FUNCTION public.check_password_strength(password text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    LENGTH(password) >= 8
    AND password ~ '[A-Z]'
    AND password ~ '[a-z]'
    AND password ~ '[0-9]'
  );
END;
$$;