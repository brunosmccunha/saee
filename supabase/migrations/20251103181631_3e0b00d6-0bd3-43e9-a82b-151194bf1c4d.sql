-- ============================================
-- CORREÇÃO: Recursão Infinita em RLS (peis ↔ paees)
-- ============================================

-- 1. POLÍTICAS ADMIN GLOBAL (PRIORIDADE MÁXIMA)
-- ============================================
-- Criar políticas universais que SEMPRE funcionam para admin global

DROP POLICY IF EXISTS "Admin Global tem acesso total a peis" ON peis;
CREATE POLICY "Admin Global tem acesso total a peis"
ON peis FOR ALL
TO public
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

DROP POLICY IF EXISTS "Admin Global tem acesso total a paees" ON paees;
CREATE POLICY "Admin Global tem acesso total a paees"
ON paees FOR ALL
TO public
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

-- 2. CORRIGIR POLÍTICA RECURSIVA EM PEIS
-- ============================================
-- Remover política que causa recursão via paees

DROP POLICY IF EXISTS "Professores podem ver PEIs dos estudantes das suas disciplinas" ON peis;

-- Recriar sem recursão (acesso direto via pei_disciplines)
CREATE POLICY "Professores podem ver PEIs dos estudantes das suas disciplinas"
ON peis FOR SELECT
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    WHERE pd.pei_id = peis.id
    AND user_is_discipline_teacher(
      (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
      pd.id
    )
  )
);

-- 3. SIMPLIFICAR POLÍTICA EM PAEES
-- ============================================
-- Remover política que pode causar recursão via peis

DROP POLICY IF EXISTS "Professores podem ver PAEEs dos estudantes das suas disciplinas" ON paees;

-- Criar política simplificada SEM referência a peis
CREATE POLICY "Professores podem ver PAEEs das suas disciplinas"
ON paees FOR SELECT
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI'::text)
  OR
  is_group_admin((auth.jwt() ->> 'email'::text), group_id)
  OR
  student_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR
  -- Acesso via user_disciplines (sem passar por peis)
  EXISTS (
    SELECT 1
    FROM user_disciplines ud
    JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
    WHERE ud.user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
    AND ud.active = true
  )
);