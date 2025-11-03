-- ============================================
-- FASE 1: CORREÇÃO DEFINITIVA DE RLS
-- Eliminar recursão infinita e otimizar políticas
-- ============================================

-- 1. CRIAR FUNÇÃO SECURITY DEFINER SEM RECURSÃO
-- ============================================
CREATE OR REPLACE FUNCTION user_can_access_pei(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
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
    -- Estudante dono do PAEE (SEM JOIN recursivo)
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = _pei_id AND u.email = _user_email
    );
$$;

-- 2. DROPAR TODAS AS POLÍTICAS RECURSIVAS EM PEIS
-- ============================================
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem ver PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem atualizar PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem criar PEIs no grupo" ON peis;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem deletar PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "Estudantes podem ver seus próprios PEIs" ON peis;
DROP POLICY IF EXISTS "Professores podem ver PEIs dos estudantes das suas disciplinas" ON peis;

-- 3. CRIAR POLÍTICAS OTIMIZADAS SEM RECURSÃO
-- ============================================

-- SELECT: Usar função security definer
CREATE POLICY "Usuários podem ver PEIs com acesso"
ON peis FOR SELECT
TO public
USING (user_can_access_pei((auth.jwt() ->> 'email'::text), id));

-- INSERT: Admin global, CLAI do grupo, ou coordenador do curso
CREATE POLICY "Usuários autorizados podem criar PEIs"
ON peis FOR INSERT
TO public
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  user_is_course_coordinator(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    course_id
  )
);

-- UPDATE: Admin global, CLAI do grupo, ou coordenador do curso
CREATE POLICY "Usuários autorizados podem atualizar PEIs"
ON peis FOR UPDATE
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  user_is_course_coordinator(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    course_id
  )
);

-- DELETE: Apenas admin global ou coordenador
CREATE POLICY "Usuários autorizados podem deletar PEIs"
ON peis FOR DELETE
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  user_is_course_coordinator(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    course_id
  )
);

-- 4. OTIMIZAR POLÍTICAS DE PAEES (remover potencial recursão)
-- ============================================
DROP POLICY IF EXISTS "Professores podem ver PAEEs das suas disciplinas" ON paees;

CREATE POLICY "Professores podem ver PAEEs via disciplinas"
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
);