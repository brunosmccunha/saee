-- =====================================================
-- CORREÇÃO CRÍTICA: Funções de Admin reconhecem CLAI
-- =====================================================

-- 1. Criar user_is_group_admin(email, group_id) para reconhecer CLAI e Administradores
CREATE OR REPLACE FUNCTION public.user_is_group_admin(
  _user_email text,
  _group_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    INNER JOIN user_profiles up ON u.id = up.user_id
    INNER JOIN profiles p ON up.profile_id = p.id
    WHERE u.email = _user_email
      AND p.group_id = _group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
$$;

-- 2. Criar sobrecarga user_is_group_admin(user_id, group_id) para retrocompatibilidade
CREATE OR REPLACE FUNCTION public.user_is_group_admin(
  _user_id uuid,
  _group_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    INNER JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
$$;

COMMENT ON FUNCTION public.user_is_group_admin(text, uuid) IS 
'Verifica se usuário é admin do grupo (perfis: Administradores ou CLAI) - versão por email';

COMMENT ON FUNCTION public.user_is_group_admin(uuid, uuid) IS 
'Verifica se usuário é admin do grupo (perfis: Administradores ou CLAI) - versão por UUID';

-- 3. Atualizar is_administracao_geral_admin() para reconhecer CLAI
CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(
  user_email text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    INNER JOIN user_profiles up ON u.id = up.user_id
    INNER JOIN profiles p ON up.profile_id = p.id
    INNER JOIN groups g ON p.group_id = g.id
    WHERE u.email = user_email
      AND g.name = 'Administração Geral'
      AND p.name IN ('Administradores', 'CLAI')
  )
$$;

COMMENT ON FUNCTION public.is_administracao_geral_admin IS 
'Verifica se usuário é admin da Administração Geral (perfis: Administradores ou CLAI)';

-- 4. Criar função para verificar coordenador de curso no grupo
CREATE OR REPLACE FUNCTION public.user_is_coordinator_in_group(
  _user_email text,
  _group_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    INNER JOIN user_profiles up ON u.id = up.user_id
    INNER JOIN profiles p ON up.profile_id = p.id
    WHERE u.email = _user_email
      AND p.group_id = _group_id
      AND p.name = 'Coordenadores de Cursos'
  )
$$;

COMMENT ON FUNCTION public.user_is_coordinator_in_group IS 
'Verifica se usuário é Coordenador de Cursos no grupo especificado';

-- 5. Atualizar policy paees_select_optimized para usar funções corrigidas
DROP POLICY IF EXISTS "paees_select_optimized" ON public.paees;

CREATE POLICY "paees_select_optimized"
ON public.paees
FOR SELECT
TO authenticated
USING (
  -- 1. Admin do sistema (Administração Geral)
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
  OR
  -- 2. Admin do grupo (CLAI ou Administradores)
  user_is_group_admin((SELECT email FROM auth.users WHERE id = auth.uid()), group_id)
  OR
  -- 3. Coordenador do grupo
  user_is_coordinator_in_group((SELECT email FROM auth.users WHERE id = auth.uid()), group_id)
  OR
  -- 4. É o próprio estudante
  student_id = auth.uid()
  OR
  -- 5. É responsável do estudante
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id
      AND u.responsible_id = auth.uid()
  )
  OR
  -- 6. É coordenador do curso relacionado
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.paee_id = paees.id
      AND c.coordenador_id = auth.uid()
  )
  OR
  -- 7. É docente de disciplina do PEI
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pei.paee_id = paees.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
);

COMMENT ON POLICY "paees_select_optimized" ON public.paees IS 
'✅ OTIMIZADO - Acesso via: admin sistema, admin grupo (CLAI/Administradores), coordenador grupo, próprio estudante, responsável, coordenador curso ou docente';

-- 6. Atualizar policy peis_select_optimized para usar funções corrigidas
DROP POLICY IF EXISTS "peis_select_optimized" ON public.peis;

CREATE POLICY "peis_select_optimized"
ON public.peis
FOR SELECT
TO authenticated
USING (
  -- 1. Admin do sistema
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
  OR
  -- 2. Admin do grupo via PAEE (CLAI ou Administradores)
  user_is_group_admin(
    (SELECT email FROM auth.users WHERE id = auth.uid()),
    (SELECT group_id FROM paees WHERE paees.id = peis.paee_id)
  )
  OR
  -- 3. Coordenador do curso
  EXISTS (
    SELECT 1 FROM courses c
    WHERE c.id = peis.course_id
      AND c.coordenador_id = auth.uid()
  )
  OR
  -- 4. Coordenador designado no PEI
  coordinator_id = auth.uid()
  OR
  -- 5. Docente com disciplina no PEI
  EXISTS (
    SELECT 1 FROM user_disciplines ud
    INNER JOIN pei_disciplines pd ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = peis.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
  OR
  -- 6. É o estudante ou responsável do estudante
  EXISTS (
    SELECT 1 FROM paees p
    JOIN users u ON u.id = p.student_id
    WHERE p.id = peis.paee_id
      AND (
        p.student_id = auth.uid()
        OR
        u.responsible_id = auth.uid()
      )
  )
);

COMMENT ON POLICY "peis_select_optimized" ON public.peis IS 
'✅ OTIMIZADO - Acesso via: admin sistema, admin grupo (CLAI/Administradores), coordenadores, docentes, estudante ou responsável';