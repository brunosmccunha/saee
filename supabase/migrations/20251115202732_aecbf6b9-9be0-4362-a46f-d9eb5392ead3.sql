-- ====================================================================
-- SOLUÇÃO DEFINITIVA - ELIMINAÇÃO DA RECURSÃO INFINITA NAS RLS POLICIES
-- Objetivo: Criar funções helper STABLE e refatorar policies para quebrar ciclos
-- ====================================================================

-- ====================================================================
-- 1. CRIAR FUNÇÕES HELPER STABLE (Security Definer)
-- ====================================================================

-- Função que verifica se usuário tem acesso ao PAEE SEM consultar peis diretamente
CREATE OR REPLACE FUNCTION user_can_access_paee(paee_uuid UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    is_system_admin(auth.uid())
    OR EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = paee_uuid
      AND (
        pa.student_id = auth.uid()
        OR user_is_group_admin(auth.uid(), pa.group_id)
        OR EXISTS (
          SELECT 1 FROM user_profiles up
          JOIN profiles p ON p.id = up.profile_id
          WHERE up.user_id = auth.uid()
          AND p.name = 'CLAI'
          AND p.group_id = pa.group_id
        )
        OR EXISTS (
          SELECT 1 FROM users u
          WHERE u.id = pa.student_id
          AND u.responsible_id = auth.uid()
        )
      )
    )
  );
$$;

-- Função que verifica se usuário tem acesso ao PEI SEM recursão
CREATE OR REPLACE FUNCTION user_can_access_pei(pei_uuid UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT (
    is_system_admin(auth.uid())
    OR EXISTS (
      SELECT 1 FROM peis pei
      WHERE pei.id = pei_uuid
      AND (
        pei.coordinator_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM courses c
          WHERE c.id = pei.course_id
          AND c.coordenador_id = auth.uid()
        )
      )
    )
    OR user_can_access_paee((SELECT paee_id FROM peis WHERE id = pei_uuid))
    OR EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pd.pei_id = pei_uuid
      AND ud.user_id = auth.uid()
      AND ud.active = true
    )
  );
$$;

-- ====================================================================
-- 2. REMOVER TODAS AS POLÍTICAS EXISTENTES DAS TABELAS AFETADAS
-- ====================================================================

DO $$ 
DECLARE 
    r RECORD;
BEGIN
    -- paees
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'paees' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON paees', r.policyname);
    END LOOP;
    
    -- peis
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'peis' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON peis', r.policyname);
    END LOOP;
    
    -- pei_disciplines
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'pei_disciplines' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON pei_disciplines', r.policyname);
    END LOOP;
    
    -- peas
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'peas' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON peas', r.policyname);
    END LOOP;
    
    -- rais
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'rais' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON rais', r.policyname);
    END LOOP;
END $$;

-- ====================================================================
-- 3. CRIAR POLÍTICAS UNIFICADAS E OTIMIZADAS USANDO FUNÇÕES HELPER
-- ====================================================================

-- 3.1 PAEES - Policy unificada SEM recursão
CREATE POLICY "unified_paees_access" ON paees
FOR SELECT
USING (user_can_access_paee(id));

CREATE POLICY "unified_paees_insert" ON paees
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.name = 'CLAI'
    AND p.group_id = paees.group_id
  )
);

CREATE POLICY "unified_paees_update" ON paees
FOR UPDATE
USING (user_can_access_paee(id))
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.name = 'CLAI'
    AND p.group_id = paees.group_id
  )
);

CREATE POLICY "unified_paees_delete" ON paees
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
);

-- 3.2 PEIS - Policy unificada usando helper
CREATE POLICY "unified_peis_access" ON peis
FOR SELECT
USING (user_can_access_pei(id));

CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), (SELECT group_id FROM paees WHERE id = peis.paee_id))
  OR coordinator_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM courses c WHERE c.id = peis.course_id AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY "unified_peis_update" ON peis
FOR UPDATE
USING (user_can_access_pei(id))
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), (SELECT group_id FROM paees WHERE id = peis.paee_id))
  OR coordinator_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM courses c WHERE c.id = peis.course_id AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY "unified_peis_delete" ON peis
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), (SELECT group_id FROM paees WHERE id = paee_id))
  OR coordinator_id = auth.uid()
);

-- 3.3 PEI_DISCIPLINES - Policy usando helper
CREATE POLICY "unified_pei_disciplines_access" ON pei_disciplines
FOR SELECT
USING (user_can_access_pei(pei_id));

CREATE POLICY "unified_pei_disciplines_insert" ON pei_disciplines
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_can_access_pei(pei_id)
);

CREATE POLICY "unified_pei_disciplines_update" ON pei_disciplines
FOR UPDATE
USING (user_can_access_pei(pei_id))
WITH CHECK (user_can_access_pei(pei_id));

CREATE POLICY "unified_pei_disciplines_delete" ON pei_disciplines
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR user_can_access_pei(pei_id)
);

-- 3.4 PEAS - Policy usando helper
CREATE POLICY "unified_peas_access" ON peas
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = pei_discipline_id))
);

CREATE POLICY "unified_peas_insert" ON peas
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = pei_discipline_id))
);

CREATE POLICY "unified_peas_update" ON peas
FOR UPDATE
USING (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = pei_discipline_id))
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = pei_discipline_id))
);

CREATE POLICY "unified_peas_delete" ON peas
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = pei_discipline_id))
);

-- 3.5 RAIS - Policy usando helper
CREATE POLICY "unified_rais_access" ON rais
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM peas WHERE id = rais.pea_id AND teacher_id = auth.uid()
  )
  OR user_can_access_pei(
    (SELECT pd.pei_id FROM peas p
     JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
     WHERE p.id = rais.pea_id)
  )
);

CREATE POLICY "unified_rais_insert" ON rais
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM peas WHERE id = rais.pea_id AND teacher_id = auth.uid()
  )
);

CREATE POLICY "unified_rais_update" ON rais
FOR UPDATE
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM peas WHERE id = rais.pea_id AND teacher_id = auth.uid()
  )
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM peas WHERE id = rais.pea_id AND teacher_id = auth.uid()
  )
);

CREATE POLICY "unified_rais_delete" ON rais
FOR DELETE
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM peas WHERE id = rais.pea_id AND teacher_id = auth.uid()
  )
);

-- ====================================================================
-- 4. CRIAR ÍNDICES PARA OTIMIZAÇÃO
-- ====================================================================

CREATE INDEX IF NOT EXISTS idx_paees_student_id ON paees(student_id);
CREATE INDEX IF NOT EXISTS idx_paees_group_id ON paees(group_id);
CREATE INDEX IF NOT EXISTS idx_peis_paee_id ON peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_peis_coordinator_id ON peis(coordinator_id);
CREATE INDEX IF NOT EXISTS idx_peis_course_id ON peis(course_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_discipline_id ON pei_disciplines(discipline_id);
CREATE INDEX IF NOT EXISTS idx_peas_teacher_id ON peas(teacher_id);
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON peas(pei_discipline_id);
CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON rais(pea_id);
CREATE INDEX IF NOT EXISTS idx_user_disciplines_user_id_active ON user_disciplines(user_id, active) WHERE active = true;