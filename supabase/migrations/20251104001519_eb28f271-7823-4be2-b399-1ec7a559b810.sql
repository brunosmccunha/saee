-- ============================================
-- APLICAR PADRÃO PAEE PARA PEIs, PEAs E RAIs
-- Substituir funções SECURITY DEFINER por subqueries diretas
-- ============================================

-- ========================================
-- 1. LIMPAR POLÍTICAS PROBLEMÁTICAS DE PEIS
-- ========================================

DROP POLICY IF EXISTS "Estudante pode ver seus PEIs" ON peis;
DROP POLICY IF EXISTS "Responsável pode ver PEIs dos menores" ON peis;
DROP POLICY IF EXISTS "CLAI pode ver PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "CLAI can manage peis in their group" ON peis;
DROP POLICY IF EXISTS "Group admins can manage their group peis" ON peis;
DROP POLICY IF EXISTS "Group admins can view their group peis" ON peis;

-- ========================================
-- 2. CRIAR POLÍTICAS CORRETAS PARA PEIS (PADRÃO PAEE)
-- ========================================

-- Estudante pode ver seus próprios PEIs
CREATE POLICY "Estudante pode ver seus PEIs"
ON peis FOR SELECT
USING (
  paee_id IN (
    SELECT pa.id FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE u.email = (auth.jwt() ->> 'email'::text)
  )
);

-- Responsável pode ver PEIs dos menores
CREATE POLICY "Responsável pode ver PEIs dos menores"
ON peis FOR SELECT
USING (
  paee_id IN (
    SELECT pa.id FROM paees pa
    JOIN users student ON student.id = pa.student_id
    JOIN users responsible ON responsible.id = student.responsible_id
    WHERE responsible.email = (auth.jwt() ->> 'email'::text)
  )
);

-- CLAI e Admins podem ver PEIs do grupo
CREATE POLICY "CLAI e Admins podem ver PEIs do grupo"
ON peis FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR paee_id IN (
    SELECT pa.id FROM paees pa
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- CLAI e Admins podem gerenciar PEIs do grupo
CREATE POLICY "CLAI e Admins podem gerenciar PEIs do grupo"
ON peis FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR paee_id IN (
    SELECT pa.id FROM paees pa
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- 3. LIMPAR POLÍTICAS PROBLEMÁTICAS DE PEAS
-- ========================================

DROP POLICY IF EXISTS "Estudante pode ver seus PEAs" ON peas;
DROP POLICY IF EXISTS "CLAI pode ver PEAs do grupo" ON peas;
DROP POLICY IF EXISTS "CLAI can manage peas in their group" ON peas;

-- ========================================
-- 4. CRIAR POLÍTICAS CORRETAS PARA PEAS (PADRÃO PAEE)
-- ========================================

-- Estudante pode ver seus próprios PEAs
CREATE POLICY "Estudante pode ver seus PEAs"
ON peas FOR SELECT
USING (
  pei_discipline_id IN (
    SELECT pd.id FROM pei_disciplines pd
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE pa.student_id = (
      SELECT u.id FROM users u
      WHERE u.email = (auth.jwt() ->> 'email'::text)
    )
  )
);

-- CLAI pode ver PEAs do grupo
CREATE POLICY "CLAI pode ver PEAs do grupo"
ON peas FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR pei_discipline_id IN (
    SELECT pd.id FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- CLAI e Admins podem gerenciar PEAs do grupo
CREATE POLICY "CLAI e Admins podem gerenciar PEAs do grupo"
ON peas FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR pei_discipline_id IN (
    SELECT pd.id FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- 5. LIMPAR POLÍTICAS PROBLEMÁTICAS DE RAIS
-- ========================================

DROP POLICY IF EXISTS "Estudante pode ver seus RAIs" ON rais;
DROP POLICY IF EXISTS "CLAI pode ver RAIs do grupo" ON rais;
DROP POLICY IF EXISTS "CLAI can manage rais in their group" ON rais;

-- ========================================
-- 6. CRIAR POLÍTICAS CORRETAS PARA RAIS (PADRÃO PAEE)
-- ========================================

-- Estudante pode ver seus próprios RAIs
CREATE POLICY "Estudante pode ver seus RAIs"
ON rais FOR SELECT
USING (
  pea_id IN (
    SELECT p.id FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pa.student_id = (
      SELECT u.id FROM users u
      WHERE u.email = (auth.jwt() ->> 'email'::text)
    )
  )
);

-- CLAI pode ver RAIs do grupo
CREATE POLICY "CLAI pode ver RAIs do grupo"
ON rais FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR pea_id IN (
    SELECT p.id FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE prof.group_id = pa.group_id
      AND prof.name IN ('Administradores', 'CLAI')
  )
);

-- CLAI e Admins podem gerenciar RAIs do grupo
CREATE POLICY "CLAI e Admins podem gerenciar RAIs do grupo"
ON rais FOR ALL
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR pea_id IN (
    SELECT p.id FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email'::text)
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE prof.group_id = pa.group_id
      AND prof.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- 7. REMOVER FUNÇÕES SECURITY DEFINER PROBLEMÁTICAS
-- ========================================

DROP FUNCTION IF EXISTS public.user_is_responsible_for_pei(text, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pei_by_paee_group(text, uuid);