-- ====================================================================
-- CONSOLIDAÇÃO E OTIMIZAÇÃO DE POLÍTICAS RLS - VERSÃO 2
-- Tabelas: paee_modules, paee_authorization_history
-- Objetivo: Resolver erros 500 por excesso de policies
-- ====================================================================

-- ====================================================================
-- 1. PAEE_MODULES - Remover TODAS as políticas primeiro
-- ====================================================================

DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'paee_modules' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON paee_modules', r.policyname);
    END LOOP;
END $$;

-- Criar política unificada para paee_modules
CREATE POLICY "unified_paee_modules_access" ON paee_modules
FOR ALL
USING (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_modules.paee_id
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
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pei.paee_id = pa.id
        AND pea.teacher_id = auth.uid()
      )
    )
  )
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_modules.paee_id
    AND (
      user_is_group_admin(auth.uid(), pa.group_id)
      OR EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
      OR EXISTS (
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1 FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pei.paee_id = pa.id
        AND pea.teacher_id = auth.uid()
      )
    )
  )
);

-- ====================================================================
-- 2. PAEE_AUTHORIZATION_HISTORY - Remover TODAS as políticas primeiro
-- ====================================================================

DO $$ 
DECLARE 
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'paee_authorization_history' AND schemaname = 'public') 
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON paee_authorization_history', r.policyname);
    END LOOP;
END $$;

-- Política de bloqueio para modificações
CREATE POLICY "block_modifications_auth_history" ON paee_authorization_history
FOR INSERT
WITH CHECK (false);

CREATE POLICY "block_updates_auth_history" ON paee_authorization_history
FOR UPDATE
USING (false);

CREATE POLICY "block_deletes_auth_history" ON paee_authorization_history
FOR DELETE
USING (false);

-- Política unificada de leitura
CREATE POLICY "unified_auth_history_view" ON paee_authorization_history
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR authorized_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_history.paee_id
    AND (
      pa.student_id = auth.uid()
      OR EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = pa.student_id
        AND u.responsible_id = auth.uid()
      )
      OR user_is_group_admin(auth.uid(), pa.group_id)
      OR EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
      OR EXISTS (
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
    )
  )
);