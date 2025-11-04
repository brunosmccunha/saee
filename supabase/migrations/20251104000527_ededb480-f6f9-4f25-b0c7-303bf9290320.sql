-- ============================================
-- CORREÇÃO DEFINITIVA: Eliminar recursão RLS
-- ============================================

-- 1. CRIAR FUNÇÃO SECURITY DEFINER ADICIONAL
-- ============================================

CREATE OR REPLACE FUNCTION public.user_is_paee_student(_user_email text, _paee_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = _paee_id AND u.email = _user_email
  )
$$;

-- 2. DROPAR POLÍTICAS PROBLEMÁTICAS DA TABELA PEIS
-- ============================================

DROP POLICY IF EXISTS "CLAI e Admins podem ver PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "Estudante pode ver seus próprios PEIs" ON peis;
DROP POLICY IF EXISTS "Responsável pode ver PEIs do estudante" ON peis;
DROP POLICY IF EXISTS "Students can view their own peis" ON peis;
DROP POLICY IF EXISTS "Responsáveis podem ver PEIs dos menores" ON peis;

-- 3. DROPAR POLÍTICAS PROBLEMÁTICAS DA TABELA PAEES
-- ============================================

DROP POLICY IF EXISTS "Professores podem ver PAEEs dos estudantes que lecionam" ON paees;
DROP POLICY IF EXISTS "Teachers can view paees for students they teach" ON paees;

-- 4. RECRIAR POLÍTICAS EM PEIS USANDO SECURITY DEFINER
-- ============================================

-- CLAI pode ver PEIs do grupo (via função)
CREATE POLICY "CLAI pode ver PEIs do grupo"
ON peis FOR SELECT
USING (
  user_can_view_pei_by_paee_group((auth.jwt() ->> 'email'::text), id)
);

-- Estudante pode ver seus próprios PEIs (via função)
CREATE POLICY "Estudante pode ver seus PEIs"
ON peis FOR SELECT
USING (
  user_is_paee_student((auth.jwt() ->> 'email'::text), paee_id)
);

-- Responsável pode ver PEIs dos menores (via função - ajustar se necessário)
CREATE POLICY "Responsável pode ver PEIs dos menores"
ON peis FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM users u
    WHERE u.email = (auth.jwt() ->> 'email'::text)
      AND EXISTS (
        SELECT 1 FROM paees pa
        JOIN users student ON student.id = pa.student_id
        WHERE pa.id = peis.paee_id
          AND student.responsible_id = u.id
      )
  )
);

-- 5. RECRIAR POLÍTICAS EM PAEES USANDO SECURITY DEFINER
-- ============================================

-- Professores podem ver PAEEs (via função)
CREATE POLICY "Professores podem ver PAEEs"
ON paees FOR SELECT
USING (
  user_can_view_paee_by_teaching((auth.jwt() ->> 'email'::text), id)
);