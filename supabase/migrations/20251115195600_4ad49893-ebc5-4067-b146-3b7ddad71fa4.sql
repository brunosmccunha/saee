-- ========================================
-- CORREÇÃO COMPLETA: Políticas RLS para CLAI + deadline_alerts
-- DROP políticas existentes e recriar
-- ========================================

-- ==========================================
-- DROP POLÍTICAS EXISTENTES (se existirem)
-- ==========================================

DROP POLICY IF EXISTS "CLAI acesso total ao grupo - paees" ON paees;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - paee_modules" ON paee_modules;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - peis" ON peis;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - pei_modules" ON pei_modules;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - peas" ON peas;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - pea_modules" ON pea_modules;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - rais" ON rais;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - rai_modules" ON rai_modules;

DROP POLICY IF EXISTS "Admins sistema veem todos alertas" ON deadline_alerts;
DROP POLICY IF EXISTS "Admins grupo veem alertas do grupo" ON deadline_alerts;
DROP POLICY IF EXISTS "CLAI vê alertas do grupo" ON deadline_alerts;
DROP POLICY IF EXISTS "Coordenadores veem alertas dos cursos" ON deadline_alerts;
DROP POLICY IF EXISTS "Professores veem próprios alertas" ON deadline_alerts;

-- ==========================================
-- 1. POLÍTICAS CLAI PARA PAEES E PAEE_MODULES
-- ==========================================

CREATE POLICY "CLAI acesso total ao grupo - paees"
ON paees FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.name = 'CLAI'
    AND p.group_id = paees.group_id
  )
);

CREATE POLICY "CLAI acesso total ao grupo - paee_modules"
ON paee_modules FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = paee_modules.paee_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

-- ==========================================
-- 2. POLÍTICAS CLAI PARA PEIS E PEI_MODULES
-- ==========================================

CREATE POLICY "CLAI acesso total ao grupo - peis"
ON peis FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = peis.paee_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

CREATE POLICY "CLAI acesso total ao grupo - pei_modules"
ON pei_modules FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pei.id = pei_modules.pei_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

-- ==========================================
-- 3. POLÍTICAS CLAI PARA PEAS E PEA_MODULES
-- ==========================================

CREATE POLICY "CLAI acesso total ao grupo - peas"
ON peas FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pd.id = peas.pei_discipline_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

CREATE POLICY "CLAI acesso total ao grupo - pea_modules"
ON pea_modules FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pea.id = pea_modules.pea_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

-- ==========================================
-- 4. POLÍTICAS CLAI PARA RAIS E RAI_MODULES
-- ==========================================

CREATE POLICY "CLAI acesso total ao grupo - rais"
ON rais FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pea.id = rais.pea_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

CREATE POLICY "CLAI acesso total ao grupo - rai_modules"
ON rai_modules FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE rai.id = rai_modules.rai_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  )
);

-- ==========================================
-- 5. POLÍTICAS RLS PARA DEADLINE_ALERTS
-- ==========================================

-- Admins do sistema veem tudo
CREATE POLICY "Admins sistema veem todos alertas"
ON deadline_alerts FOR SELECT
TO authenticated
USING (is_system_admin(auth.uid()));

-- Admins de grupo veem alertas do grupo
CREATE POLICY "Admins grupo veem alertas do grupo"
ON deadline_alerts FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM (
      -- Se for PEI
      SELECT peis.id as registro_id, pa.group_id
      FROM peis
      JOIN paees pa ON pa.id = peis.paee_id
      WHERE deadline_alerts.tipo = 'PEI'
      
      UNION ALL
      
      -- Se for PEA
      SELECT peas.id as registro_id, pa.group_id
      FROM peas
      JOIN pei_disciplines pd ON pd.id = peas.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE deadline_alerts.tipo = 'PEA'
      
      UNION ALL
      
      -- Se for RAI
      SELECT rais.id as registro_id, pa.group_id
      FROM rais
      JOIN peas pea ON pea.id = rais.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE deadline_alerts.tipo = 'RAI'
    ) registros
    WHERE registros.registro_id = deadline_alerts.registro_id
    AND user_is_group_admin(auth.uid(), registros.group_id)
  )
);

-- CLAI vê alertas do grupo
CREATE POLICY "CLAI vê alertas do grupo"
ON deadline_alerts FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM (
      -- Se for PEI
      SELECT peis.id as registro_id, pa.group_id
      FROM peis
      JOIN paees pa ON pa.id = peis.paee_id
      WHERE deadline_alerts.tipo = 'PEI'
      
      UNION ALL
      
      -- Se for PEA
      SELECT peas.id as registro_id, pa.group_id
      FROM peas
      JOIN pei_disciplines pd ON pd.id = peas.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE deadline_alerts.tipo = 'PEA'
      
      UNION ALL
      
      -- Se for RAI
      SELECT rais.id as registro_id, pa.group_id
      FROM rais
      JOIN peas pea ON pea.id = rais.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE deadline_alerts.tipo = 'RAI'
    ) registros
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE registros.registro_id = deadline_alerts.registro_id
    AND p.name = 'CLAI'
    AND p.group_id = registros.group_id
  )
);

-- Coordenadores veem alertas dos seus cursos
CREATE POLICY "Coordenadores veem alertas dos cursos"
ON deadline_alerts FOR SELECT
TO authenticated
USING (
  deadline_alerts.coordenador_id = auth.uid()
);

-- Professores veem seus próprios alertas
CREATE POLICY "Professores veem próprios alertas"
ON deadline_alerts FOR SELECT
TO authenticated
USING (
  deadline_alerts.responsavel_id = auth.uid()
);