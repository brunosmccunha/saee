-- =====================================================
-- CORREÇÃO DE RECURSÃO INFINITA NAS POLÍTICAS RLS
-- =====================================================
-- Problema: Funções auxiliares causam recursão ao referenciar
-- tabelas que também têm RLS, criando loops infinitos.
-- Solução: SECURITY DEFINER para executar sem verificar RLS.
-- =====================================================

-- 1. DROPAR POLÍTICAS PROBLEMÁTICAS TEMPORARIAMENTE
DROP POLICY IF EXISTS "CLAI e Admins podem ver PAEEs do grupo" ON paees;
DROP POLICY IF EXISTS "Professores podem ver PAEEs dos estudantes que lecionam" ON paees;
DROP POLICY IF EXISTS "Estudante pode ver seu próprio PAEE" ON paees;
DROP POLICY IF EXISTS "Responsável pode ver PAEE do estudante" ON paees;
DROP POLICY IF EXISTS "CLAI e Admins podem gerenciar PAEEs" ON paees;
DROP POLICY IF EXISTS "Todos podem inserir PAEEs" ON paees;

DROP POLICY IF EXISTS "Coordenador pode ver PEIs do curso" ON peis;
DROP POLICY IF EXISTS "Professor pode ver PEIs das disciplinas que leciona" ON peis;
DROP POLICY IF EXISTS "Estudante pode ver seus próprios PEIs" ON peis;
DROP POLICY IF EXISTS "Responsável pode ver PEIs do estudante" ON peis;
DROP POLICY IF EXISTS "CLAI e Admins podem ver PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "Coordenador pode criar PEI" ON peis;
DROP POLICY IF EXISTS "Coordenador pode atualizar PEI" ON peis;
DROP POLICY IF EXISTS "Coordenador pode deletar PEI" ON peis;

-- 2. RECRIAR FUNÇÕES AUXILIARES COM SECURITY DEFINER
-- Isso evita recursão porque a função executa com privilégios do owner,
-- ignorando RLS durante a verificação

CREATE OR REPLACE FUNCTION public.is_system_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER -- CRÍTICO: Evita recursão!
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE u.email = user_email
      AND p.name = 'Administradores'
      AND g.name = 'Administração Geral'
  )
$$;

CREATE OR REPLACE FUNCTION public.user_has_profile_in_group(_user_email text, _group_id uuid, _profile_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER -- CRÍTICO: Evita recursão!
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = _user_email
      AND p.group_id = _group_id
      AND p.name = _profile_name
  )
$$;

CREATE OR REPLACE FUNCTION public.is_group_admin(user_email text, target_group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER -- CRÍTICO: Evita recursão!
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = user_email
      AND p.group_id = target_group_id
      AND p.name = 'Administradores'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER -- CRÍTICO: Evita recursão!
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE u.email = user_email
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  )
$$;

CREATE OR REPLACE FUNCTION public.user_can_access_pei(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER -- CRÍTICO: Evita recursão!
SET search_path = public
AS $$
  SELECT 
    -- Admin global sempre pode acessar
    is_system_admin(_user_email)
    OR
    -- Coordenador do curso do PEI
    EXISTS (
      SELECT 1 FROM peis p
      JOIN users u ON u.id = p.coordinator_id
      WHERE p.id = _pei_id AND u.email = _user_email
    )
    OR
    -- Professor de alguma disciplina do PEI
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id
      WHERE pd.pei_id = _pei_id 
        AND u.email = _user_email
        AND ud.active = true
    )
    OR
    -- Estudante dono do PAEE
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = _pei_id AND u.email = _user_email
    )
$$;

-- 3. RECRIAR POLÍTICAS PAEES COM FUNÇÕES CORRIGIDAS

CREATE POLICY "CLAI e Admins podem ver PAEEs do grupo"
ON paees FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
  OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);

CREATE POLICY "Professores podem ver PAEEs dos estudantes que lecionam"
ON paees FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis p
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE p.paee_id = paees.id
      AND u.email = (auth.jwt() ->> 'email'::text)
      AND ud.active = true
  )
);

CREATE POLICY "Estudante pode ver seu próprio PAEE"
ON paees FOR SELECT
USING (
  student_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
);

CREATE POLICY "Responsável pode ver PAEE do estudante"
ON paees FOR SELECT
USING (
  student_id IN (
    SELECT id FROM users 
    WHERE responsible_id IN (
      SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
    )
  )
);

CREATE POLICY "CLAI e Admins podem gerenciar PAEEs"
ON paees FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
  OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);

CREATE POLICY "Todos autenticados podem inserir PAEEs"
ON paees FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- 4. RECRIAR POLÍTICAS PEIS COM FUNÇÕES CORRIGIDAS

CREATE POLICY "Coordenador pode ver PEIs do curso"
ON peis FOR SELECT
USING (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
);

CREATE POLICY "Professor pode ver PEIs das disciplinas que leciona"
ON peis FOR SELECT
USING (
  id IN (
    SELECT pei_id FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE u.email = (auth.jwt() ->> 'email'::text)
      AND ud.active = true
  )
);

CREATE POLICY "Estudante pode ver seus próprios PEIs"
ON peis FOR SELECT
USING (
  paee_id IN (
    SELECT id FROM paees 
    WHERE student_id IN (
      SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
    )
  )
);

CREATE POLICY "Responsável pode ver PEIs do estudante"
ON peis FOR SELECT
USING (
  paee_id IN (
    SELECT id FROM paees 
    WHERE student_id IN (
      SELECT id FROM users 
      WHERE responsible_id IN (
        SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
      )
    )
  )
);

CREATE POLICY "CLAI e Admins podem ver PEIs do grupo"
ON peis FOR SELECT
USING (
  paee_id IN (
    SELECT id FROM paees 
    WHERE is_system_admin((auth.jwt() ->> 'email'::text))
      OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
      OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
  )
);

CREATE POLICY "Coordenador pode criar PEI"
ON peis FOR INSERT
WITH CHECK (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
);

CREATE POLICY "Coordenador pode atualizar PEI"
ON peis FOR UPDATE
USING (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
);

CREATE POLICY "Coordenador pode deletar PEI"
ON peis FOR DELETE
USING (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
);