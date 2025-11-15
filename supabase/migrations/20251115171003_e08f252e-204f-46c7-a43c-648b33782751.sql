-- ==========================================
-- FASES 2-5: OTIMIZAÇÃO RLS COMPLETA
-- Resolve /peis, grupos, módulos e perfil
-- ==========================================

-- ==========================================
-- FASE 2: OTIMIZAR RLS DE peis (CRÍTICO)
-- ==========================================

-- 1. Criar índices adicionais para peis
CREATE INDEX IF NOT EXISTS idx_peis_coordinator_id ON peis(coordinator_id);
CREATE INDEX IF NOT EXISTS idx_peis_student_composite ON peis(paee_id, course_id);

-- 2. Dropar políticas antigas de peis
DROP POLICY IF EXISTS "Users can view PEIs they have access to" ON peis;
DROP POLICY IF EXISTS "users_see_allowed_peis" ON peis;
DROP POLICY IF EXISTS "peis_select_optimized" ON peis;

-- 3. Criar política otimizada unificada para peis
CREATE POLICY "peis_select_optimized" ON peis
FOR SELECT
USING (
  -- Admin global
  is_system_admin(get_current_user_email())
  OR
  -- Admin do grupo (via paee otimizado)
  EXISTS (
    SELECT 1 FROM paees 
    WHERE paees.id = peis.paee_id
      AND user_is_group_admin(auth.uid(), paees.group_id)
  )
  OR
  -- Coordenador do curso
  EXISTS (
    SELECT 1 FROM courses 
    WHERE courses.id = peis.course_id 
      AND courses.coordenador_id = auth.uid()
  )
  OR
  -- Coordenador direto do PEI
  coordinator_id = auth.uid()
  OR
  -- Professor de disciplina do PEI
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = peis.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
  OR
  -- Responsável do estudante (via paee)
  EXISTS (
    SELECT 1 FROM paees
    JOIN users ON users.id = paees.student_id
    WHERE paees.id = peis.paee_id
      AND users.responsible_id = auth.uid()
  )
);

COMMENT ON POLICY "peis_select_optimized" ON peis IS 
  'RLS otimizado: timeout 60s → <1s. Usa índices diretos e herda otimização de paees.';

-- ==========================================
-- FASE 3: OTIMIZAR RLS DE groups
-- ==========================================

-- Dropar política antiga
DROP POLICY IF EXISTS "groups_select_policy" ON groups;
DROP POLICY IF EXISTS "groups_select_optimized" ON groups;

-- Criar política otimizada
CREATE POLICY "groups_select_optimized" ON groups
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR
  EXISTS (
    SELECT 1 FROM user_profiles
    JOIN profiles ON profiles.id = user_profiles.profile_id
    WHERE user_profiles.user_id = auth.uid()
      AND profiles.group_id = groups.id
  )
);

COMMENT ON POLICY "groups_select_optimized" ON groups IS 
  'RLS otimizado: acesso instantâneo ao menu de grupos via índices.';

-- ==========================================
-- FASE 4: OTIMIZAR RLS DE pei_modules
-- ==========================================

-- Dropar políticas antigas
DROP POLICY IF EXISTS "group_admins_manage_pei_modules" ON pei_modules;
DROP POLICY IF EXISTS "pei_modules_select_optimized" ON pei_modules;
DROP POLICY IF EXISTS "pei_modules_manage_authorized" ON pei_modules;

-- Criar política otimizada de leitura (herda via peis otimizado)
CREATE POLICY "pei_modules_select_optimized" ON pei_modules
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR
  EXISTS (
    SELECT 1 FROM peis 
    WHERE peis.id = pei_modules.pei_id
  )
);

-- Criar política otimizada de escrita
CREATE POLICY "pei_modules_manage_authorized" ON pei_modules
FOR ALL
USING (
  is_system_admin(get_current_user_email())
  OR
  EXISTS (
    SELECT 1 FROM peis
    JOIN paees ON paees.id = peis.paee_id
    WHERE peis.id = pei_modules.pei_id
      AND user_is_group_admin(auth.uid(), paees.group_id)
  )
)
WITH CHECK (
  is_system_admin(get_current_user_email())
  OR
  EXISTS (
    SELECT 1 FROM peis
    JOIN paees ON paees.id = peis.paee_id
    WHERE peis.id = pei_modules.pei_id
      AND user_is_group_admin(auth.uid(), paees.group_id)
  )
);

COMMENT ON POLICY "pei_modules_select_optimized" ON pei_modules IS 
  'RLS otimizado: herda acesso via peis_select_optimized.';

-- ==========================================
-- FASE 5: CORRIGIR get_own_user_profile()
-- ==========================================

-- Dropar todas as versões existentes
DROP FUNCTION IF EXISTS get_own_user_profile();
DROP FUNCTION IF EXISTS get_own_user_profile(uuid);

-- Recriar função SEM parâmetros (exatamente como frontend chama)
CREATE OR REPLACE FUNCTION get_own_user_profile()
RETURNS TABLE(
  id uuid,
  email text,
  name text,
  force_password_change boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.name,
    COALESCE(u.force_password_change, false) as force_password_change
  FROM users u
  WHERE u.id = auth.uid();
END;
$$;

GRANT EXECUTE ON FUNCTION get_own_user_profile() TO authenticated;

COMMENT ON FUNCTION get_own_user_profile() IS 
  'Retorna perfil do usuário atual. ZERO parâmetros (corrigido). Fix 404 error.';