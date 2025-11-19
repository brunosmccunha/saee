-- ========================================
-- CORREÇÃO CRÍTICA DE SEGURANÇA
-- Problema 1: user_bonds totalmente pública
-- Problema 2: deadline_alerts_view sem RLS
-- ========================================

-- ========================================
-- PARTE 1: CORRIGIR user_bonds
-- ========================================

-- 1. Remover política pública perigosa
DROP POLICY IF EXISTS "user_bonds_temp_all_access" ON public.user_bonds;

-- 2. SELECT: Próprio usuário vê seus vínculos
CREATE POLICY "users_view_own_bonds"
ON public.user_bonds FOR SELECT
TO authenticated
USING (user_id = auth.uid());

-- 3. SELECT: Admin sistema vê todos
CREATE POLICY "admins_view_all_bonds"
ON public.user_bonds FOR SELECT
TO authenticated
USING (is_system_admin(auth.uid()));

-- 4. SELECT: Admin/CLAI do grupo vê vínculos do grupo
CREATE POLICY "group_admins_view_group_bonds"
ON public.user_bonds FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = user_bonds.user_id
    WHERE up.user_id = auth.uid()
    AND p.name IN ('Administrador', 'Administradores', 'CLAI')
    AND p.group_id IN (
      SELECT up2.profile_id 
      FROM user_profiles up2
      JOIN profiles p2 ON p2.id = up2.profile_id
      WHERE up2.user_id = u.id
    )
  )
);

-- 5. SELECT: Coordenador vê vínculos dos seus cursos
CREATE POLICY "coordinators_view_course_bonds"
ON public.user_bonds FOR SELECT
TO authenticated
USING (
  course_id IS NOT NULL
  AND EXISTS (
    SELECT 1 FROM courses c
    WHERE c.id = user_bonds.course_id
    AND c.coordenador_id = auth.uid()
  )
);

-- 6. INSERT/UPDATE/DELETE: Admin sistema pode tudo
CREATE POLICY "admins_manage_all_bonds"
ON public.user_bonds FOR ALL
TO authenticated
USING (is_system_admin(auth.uid()))
WITH CHECK (is_system_admin(auth.uid()));

-- 7. INSERT/UPDATE/DELETE: Admin do grupo gerencia vínculos do grupo
CREATE POLICY "group_admins_manage_group_bonds"
ON public.user_bonds FOR ALL
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = user_bonds.user_id
    WHERE up.user_id = auth.uid()
    AND p.name IN ('Administrador', 'Administradores')
    AND p.group_id IN (
      SELECT p2.group_id 
      FROM user_profiles up2
      JOIN profiles p2 ON p2.id = up2.profile_id
      WHERE up2.user_id = u.id
    )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = user_bonds.user_id
    WHERE up.user_id = auth.uid()
    AND p.name IN ('Administrador', 'Administradores')
    AND p.group_id IN (
      SELECT p2.group_id 
      FROM user_profiles up2
      JOIN profiles p2 ON p2.id = up2.profile_id
      WHERE up2.user_id = u.id
    )
  )
);

-- ========================================
-- PARTE 2: PROTEGER deadline_alerts_view
-- ========================================

-- Nota: Views não suportam RLS diretamente no PostgreSQL
-- A view JÁ está protegida pelo WHERE clause que filtra por permissões
-- Vamos garantir que a tabela base deadline_alerts tenha RLS

-- Verificar se RLS está habilitado na tabela base
ALTER TABLE public.deadline_alerts ENABLE ROW LEVEL SECURITY;

-- Política SELECT para deadline_alerts (base da view)
DROP POLICY IF EXISTS "users_view_relevant_deadline_alerts" ON public.deadline_alerts;

CREATE POLICY "users_view_relevant_deadline_alerts"
ON public.deadline_alerts FOR SELECT
TO authenticated
USING (
  -- Admin sistema vê tudo
  is_system_admin(auth.uid())
  OR
  -- Responsável pelo alerta
  responsavel_id = auth.uid()
  OR
  -- Coordenador do alerta
  coordenador_id = auth.uid()
  OR
  -- Admin/CLAI do grupo (via curso do alerta)
  EXISTS (
    SELECT 1 
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE (
      (tipo = 'PEI' AND registro_id = pei.id)
      OR (tipo = 'PEA' AND EXISTS (
        SELECT 1 FROM peas pe 
        JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id
        WHERE pd.pei_id = pei.id AND pe.id = registro_id
      ))
      OR (tipo = 'RAI' AND EXISTS (
        SELECT 1 FROM rais r
        JOIN peas pe ON r.pea_id = pe.id
        JOIN pei_disciplines pd ON pe.pei_discipline_id = pd.id
        WHERE pd.pei_id = pei.id AND r.id = registro_id
      ))
    )
    AND p.name IN ('Administrador', 'Administradores', 'CLAI')
    AND p.group_id = pa.group_id
  )
);

-- ========================================
-- PARTE 3: ÍNDICES PARA PERFORMANCE
-- ========================================

-- Acelerar políticas RLS de user_bonds
CREATE INDEX IF NOT EXISTS idx_user_bonds_user_id ON public.user_bonds(user_id);
CREATE INDEX IF NOT EXISTS idx_user_bonds_course_id ON public.user_bonds(course_id) WHERE course_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_user_bonds_active ON public.user_bonds(active) WHERE active = true;

-- Acelerar políticas RLS de deadline_alerts
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_responsavel ON public.deadline_alerts(responsavel_id) WHERE responsavel_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_coordenador ON public.deadline_alerts(coordenador_id) WHERE coordenador_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_tipo_registro ON public.deadline_alerts(tipo, registro_id);

-- ========================================
-- VALIDAÇÃO
-- ========================================

-- Verificar se RLS está habilitado
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'user_bonds' 
    AND rowsecurity = true
  ) THEN
    RAISE EXCEPTION 'RLS não está habilitado em user_bonds!';
  END IF;
  
  IF NOT EXISTS (
    SELECT 1 FROM pg_tables 
    WHERE schemaname = 'public' 
    AND tablename = 'deadline_alerts' 
    AND rowsecurity = true
  ) THEN
    RAISE EXCEPTION 'RLS não está habilitado em deadline_alerts!';
  END IF;
  
  RAISE NOTICE '✅ Correções de segurança aplicadas com sucesso!';
END $$;