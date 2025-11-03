-- =====================================================
-- CORREÇÃO DEFINITIVA RECURSÃO INFINITA - V4 (CORRIGIDO)
-- =====================================================

-- 1. CRIAR FUNÇÕES SECURITY DEFINER PARA QUERIES CRUZADAS
-- Essas funções fazem JOINs entre paees ↔ peis SEM acionar RLS

-- Verificar se usuário pode ver PEI baseado no grupo do PAEE
CREATE OR REPLACE FUNCTION public.user_can_view_pei_by_paee_group(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON u.email = _user_email
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE p.id = _pei_id
      AND prof.group_id = pa.group_id
      AND prof.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
  )
$$;

-- Verificar se usuário pode ver PAEE baseado em PEIs que leciona
CREATE OR REPLACE FUNCTION public.user_can_view_paee_by_teaching(_user_email text, _paee_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis p ON p.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE pa.id = _paee_id
      AND u.email = _user_email
      AND ud.active = true
  )
$$;

-- Verificar se é coordenador do curso do PEI
CREATE OR REPLACE FUNCTION public.user_is_pei_course_coordinator(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM peis p
    JOIN courses c ON c.id = p.course_id
    JOIN users u ON u.email = _user_email
    WHERE p.id = _pei_id
      AND c.coordenador_id = u.id
  )
$$;

-- Verificar se é estudante do PAEE
CREATE OR REPLACE FUNCTION public.user_is_paee_student(_user_email text, _paee_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = _paee_id
      AND u.email = _user_email
  )
$$;

-- 2. DROPAR POLÍTICAS PROBLEMÁTICAS DE PEIS
DROP POLICY IF EXISTS "System admins can manage peis" ON public.peis;
DROP POLICY IF EXISTS "Group admins can manage their group peis" ON public.peis;
DROP POLICY IF EXISTS "CLAI can manage peis in their group" ON public.peis;
DROP POLICY IF EXISTS "Coordinators can manage peis in their group" ON public.peis;
DROP POLICY IF EXISTS "Coordinators can view peis in their courses" ON public.peis;
DROP POLICY IF EXISTS "Coordinators can manage their own peis" ON public.peis;
DROP POLICY IF EXISTS "Teachers can view peis for disciplines they teach" ON public.peis;
DROP POLICY IF EXISTS "Students can view their own peis" ON public.peis;

-- 3. RECRIAR POLÍTICAS DE PEIS SEM RECURSÃO
CREATE POLICY "System admins can manage peis"
ON public.peis
FOR ALL
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

CREATE POLICY "Group admins can manage their group peis"
ON public.peis
FOR ALL
TO authenticated
USING (user_can_view_pei_by_paee_group((auth.jwt() ->> 'email'::text), id))
WITH CHECK (user_can_view_pei_by_paee_group((auth.jwt() ->> 'email'::text), id));

CREATE POLICY "CLAI can manage peis in their group"
ON public.peis
FOR ALL
TO authenticated
USING (user_can_view_pei_by_paee_group((auth.jwt() ->> 'email'::text), id))
WITH CHECK (user_can_view_pei_by_paee_group((auth.jwt() ->> 'email'::text), id));

CREATE POLICY "Coordinators can view peis in their courses"
ON public.peis
FOR SELECT
TO authenticated
USING (user_is_pei_course_coordinator((auth.jwt() ->> 'email'::text), id));

CREATE POLICY "Coordinators can manage their own peis"
ON public.peis
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM users u 
    WHERE u.email = (auth.jwt() ->> 'email'::text) 
    AND u.id = coordinator_id
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM users u 
    WHERE u.email = (auth.jwt() ->> 'email'::text) 
    AND u.id = coordinator_id
  )
);

CREATE POLICY "Teachers can view peis for disciplines they teach"
ON public.peis
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE pd.pei_id = peis.id
      AND u.email = (auth.jwt() ->> 'email'::text)
      AND ud.active = true
  )
);

CREATE POLICY "Students can view their own peis"
ON public.peis
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM paees pa
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    WHERE pa.id = peis.paee_id
      AND u.id = pa.student_id
  )
);

-- 4. DROPAR POLÍTICAS PROBLEMÁTICAS DE PAEES
DROP POLICY IF EXISTS "System admins can manage paees" ON public.paees;
DROP POLICY IF EXISTS "Group admins can manage their group paees" ON public.paees;
DROP POLICY IF EXISTS "CLAI can manage paees in their group" ON public.paees;
DROP POLICY IF EXISTS "Coordinators can view paees in their courses" ON public.paees;
DROP POLICY IF EXISTS "Teachers can view paees for students they teach" ON public.paees;
DROP POLICY IF EXISTS "Students can view their own paees" ON public.paees;

-- 5. RECRIAR POLÍTICAS DE PAEES SEM RECURSÃO
CREATE POLICY "System admins can manage paees"
ON public.paees
FOR ALL
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

CREATE POLICY "Group admins can manage their group paees"
ON public.paees
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = (auth.jwt() ->> 'email'::text)
      AND p.group_id = paees.group_id
      AND p.name = 'Administradores'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = (auth.jwt() ->> 'email'::text)
      AND p.group_id = paees.group_id
      AND p.name = 'Administradores'
  )
);

CREATE POLICY "CLAI can manage paees in their group"
ON public.paees
FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = (auth.jwt() ->> 'email'::text)
      AND p.group_id = paees.group_id
      AND p.name = 'CLAI'
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = (auth.jwt() ->> 'email'::text)
      AND p.group_id = paees.group_id
      AND p.name = 'CLAI'
  )
);

CREATE POLICY "Teachers can view paees for students they teach"
ON public.paees
FOR SELECT
TO authenticated
USING (user_can_view_paee_by_teaching((auth.jwt() ->> 'email'::text), id));

CREATE POLICY "Students can view their own paees"
ON public.paees
FOR SELECT
TO authenticated
USING (user_is_paee_student((auth.jwt() ->> 'email'::text), id));