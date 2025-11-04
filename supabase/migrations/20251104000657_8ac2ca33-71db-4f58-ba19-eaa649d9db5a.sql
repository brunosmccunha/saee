-- ============================================
-- CORREÇÃO DEFINITIVA: Eliminar recursão RLS
-- Etapa 2: Recriar políticas usando SECURITY DEFINER
-- ============================================

-- 1. POLÍTICAS PARA PEIS (usando funções SECURITY DEFINER)
-- ============================================

-- CLAI pode ver PEIs do grupo
CREATE POLICY "CLAI pode ver PEIs do grupo"
ON peis FOR SELECT
USING (
  user_can_view_pei_by_paee_group((auth.jwt() ->> 'email'::text), id)
);

-- Estudante pode ver seus próprios PEIs
CREATE POLICY "Estudante pode ver seus PEIs"
ON peis FOR SELECT
USING (
  user_is_paee_student((auth.jwt() ->> 'email'::text), paee_id)
);

-- Responsável pode ver PEIs dos menores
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

-- 2. POLÍTICAS PARA PAEES (usando funções SECURITY DEFINER)
-- ============================================

-- Professores podem ver PAEEs
CREATE POLICY "Professores podem ver PAEEs"
ON paees FOR SELECT
USING (
  user_can_view_paee_by_teaching((auth.jwt() ->> 'email'::text), id)
);