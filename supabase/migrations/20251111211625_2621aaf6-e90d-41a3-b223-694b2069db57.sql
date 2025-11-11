-- ============================================
-- FASE 1: CORRIGIR RLS PARA BLOQUEAR MÓDULOS NÃO AUTORIZADOS
-- ============================================

-- Drop funções existentes com CASCADE para remover policies dependentes
DROP FUNCTION IF EXISTS public.user_can_view_pei_module(text, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.user_can_view_pea_module(text, uuid) CASCADE;
DROP FUNCTION IF EXISTS public.user_can_view_rai_module(text, uuid) CASCADE;

-- Função para verificar se usuário pode visualizar módulos PEI
CREATE FUNCTION public.user_can_view_pei_module(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Admin global pode ver tudo
  SELECT is_system_admin(_user_email)
  OR EXISTS (
    -- Coordenador do PEI pode ver se autorizado
    SELECT 1 FROM peis p
    JOIN users u ON u.id = p.coordinator_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = _pei_id 
      AND u.email = _user_email
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- Docente das disciplinas pode ver se autorizado
    SELECT 1 FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE pd.pei_id = _pei_id 
      AND u.email = _user_email
      AND ud.active = true
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- Estudante pode ver sempre (para autorização)
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE p.id = _pei_id AND u.email = _user_email
  )
  OR EXISTS (
    -- Responsável pode ver sempre (para autorização)
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE p.id = _pei_id AND responsible.email = _user_email
  )
  OR EXISTS (
    -- Admin do grupo pode ver se autorizado
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN groups g ON g.id = pa.group_id
    JOIN profiles prof ON prof.group_id = g.id
    JOIN user_profiles up ON up.profile_id = prof.id
    JOIN users u ON u.id = up.user_id
    WHERE p.id = _pei_id
      AND u.email = _user_email
      AND prof.name = 'Administradores'
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- CLAI pode ver se autorizado
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN groups g ON g.id = pa.group_id
    JOIN profiles prof ON prof.group_id = g.id
    JOIN user_profiles up ON up.profile_id = prof.id
    JOIN users u ON u.id = up.user_id
    WHERE p.id = _pei_id
      AND u.email = _user_email
      AND prof.name = 'CLAI'
      AND pa.authorization_status = 'authorized'
  )
$$;

-- Função para verificar se usuário pode visualizar módulos PEA
CREATE FUNCTION public.user_can_view_pea_module(_user_email text, _pea_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Admin global pode ver tudo
  SELECT is_system_admin(_user_email)
  OR EXISTS (
    -- Professor da disciplina pode ver se autorizado
    SELECT 1 FROM peas pea
    JOIN users u ON u.id = pea.teacher_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE pea.id = _pea_id 
      AND u.email = _user_email
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- Coordenador do PEI pode ver se autorizado
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN users u ON u.id = p.coordinator_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE pea.id = _pea_id 
      AND u.email = _user_email
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- Estudante pode ver sempre (para autorização)
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE pea.id = _pea_id AND u.email = _user_email
  )
  OR EXISTS (
    -- Responsável pode ver sempre (para autorização)
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE pea.id = _pea_id AND responsible.email = _user_email
  )
  OR EXISTS (
    -- Admin do grupo pode ver se autorizado
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN groups g ON g.id = pa.group_id
    JOIN profiles prof ON prof.group_id = g.id
    JOIN user_profiles up ON up.profile_id = prof.id
    JOIN users u ON u.id = up.user_id
    WHERE pea.id = _pea_id
      AND u.email = _user_email
      AND prof.name = 'Administradores'
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- CLAI pode ver se autorizado
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN groups g ON g.id = pa.group_id
    JOIN profiles prof ON prof.group_id = g.id
    JOIN user_profiles up ON up.profile_id = prof.id
    JOIN users u ON u.id = up.user_id
    WHERE pea.id = _pea_id
      AND u.email = _user_email
      AND prof.name = 'CLAI'
      AND pa.authorization_status = 'authorized'
  )
$$;

-- Função para verificar se usuário pode visualizar módulos RAI
CREATE FUNCTION public.user_can_view_rai_module(_user_email text, _rai_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  -- Admin global pode ver tudo
  SELECT is_system_admin(_user_email)
  OR EXISTS (
    -- Professor da disciplina pode ver se autorizado
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN users u ON u.id = pea.teacher_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE r.id = _rai_id 
      AND u.email = _user_email
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- Coordenador do PEI pode ver se autorizado
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN users u ON u.id = p.coordinator_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE r.id = _rai_id 
      AND u.email = _user_email
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- Estudante pode ver sempre (para autorização)
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON u.id = pa.student_id
    WHERE r.id = _rai_id AND u.email = _user_email
  )
  OR EXISTS (
    -- Responsável pode ver sempre (para autorização)
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users student ON student.id = pa.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE r.id = _rai_id AND responsible.email = _user_email
  )
  OR EXISTS (
    -- Admin do grupo pode ver se autorizado
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN groups g ON g.id = pa.group_id
    JOIN profiles prof ON prof.group_id = g.id
    JOIN user_profiles up ON up.profile_id = prof.id
    JOIN users u ON u.id = up.user_id
    WHERE r.id = _rai_id
      AND u.email = _user_email
      AND prof.name = 'Administradores'
      AND pa.authorization_status = 'authorized'
  )
  OR EXISTS (
    -- CLAI pode ver se autorizado
    SELECT 1 FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN groups g ON g.id = pa.group_id
    JOIN profiles prof ON prof.group_id = g.id
    JOIN user_profiles up ON up.profile_id = prof.id
    JOIN users u ON u.id = up.user_id
    WHERE r.id = _rai_id
      AND u.email = _user_email
      AND prof.name = 'CLAI'
      AND pa.authorization_status = 'authorized'
  )
$$;

-- Recriar policies RLS que foram deletadas com CASCADE
CREATE POLICY "Usuários autorizados podem ver módulos PEI"
ON pei_modules FOR SELECT
USING (user_can_view_pei_module((auth.jwt() ->> 'email'), pei_id));

CREATE POLICY "Usuários autorizados podem atualizar módulos PEI"
ON pei_modules FOR UPDATE
USING (user_can_view_pei_module((auth.jwt() ->> 'email'), pei_id));

CREATE POLICY "Usuários autorizados podem inserir módulos PEI"
ON pei_modules FOR INSERT
WITH CHECK (user_can_view_pei_module((auth.jwt() ->> 'email'), pei_id));

CREATE POLICY "Usuários autorizados podem ver módulos PEA"
ON pea_modules FOR SELECT
USING (user_can_view_pea_module((auth.jwt() ->> 'email'), pea_id));

CREATE POLICY "Usuários autorizados podem atualizar módulos PEA"
ON pea_modules FOR UPDATE
USING (user_can_view_pea_module((auth.jwt() ->> 'email'), pea_id));

CREATE POLICY "Usuários autorizados podem inserir módulos PEA"
ON pea_modules FOR INSERT
WITH CHECK (user_can_view_pea_module((auth.jwt() ->> 'email'), pea_id));

CREATE POLICY "Usuários autorizados podem ver módulos RAI"
ON rai_modules FOR SELECT
USING (user_can_view_rai_module((auth.jwt() ->> 'email'), rai_id));

CREATE POLICY "Usuários autorizados podem atualizar módulos RAI"
ON rai_modules FOR UPDATE
USING (user_can_view_rai_module((auth.jwt() ->> 'email'), rai_id));

CREATE POLICY "Usuários autorizados podem inserir módulos RAI"
ON rai_modules FOR INSERT
WITH CHECK (user_can_view_rai_module((auth.jwt() ->> 'email'), rai_id));