-- ================================================================
-- CORREÇÃO: Policy 6 de paee_modules usando SECURITY DEFINER
-- Objetivo: Corrigir acesso de professores aos módulos PAEE
-- Impacto: Apenas Policy 6 - demais policies inalteradas
-- ================================================================

-- 1. Criar função SECURITY DEFINER para verificar acesso de professores
CREATE OR REPLACE FUNCTION public.user_can_view_paee_modules(
  p_paee_id uuid,
  p_user_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Verifica se o professor tem acesso ao PAEE através de:
  -- 1. PEA vinculada ao PAEE (via pei_discipline_id)
  -- 2. Disciplina ativa (user_disciplines) relacionada ao PEI do PAEE
  
  SELECT EXISTS (
    -- Opção 1: Professor tem PEA relacionada ao PAEE
    SELECT 1
    FROM peis
    INNER JOIN pei_disciplines ON pei_disciplines.pei_id = peis.id
    INNER JOIN peas ON peas.pei_discipline_id = pei_disciplines.id
    WHERE peis.paee_id = p_paee_id
      AND peas.teacher_id = p_user_id
      AND peas.status != 'Concluído'
    
    UNION
    
    -- Opção 2: Professor tem disciplina ativa relacionada ao PAEE
    SELECT 1
    FROM peis
    INNER JOIN pei_disciplines ON pei_disciplines.pei_id = peis.id
    INNER JOIN user_disciplines ON user_disciplines.discipline_id = pei_disciplines.discipline_id
    WHERE peis.paee_id = p_paee_id
      AND user_disciplines.user_id = p_user_id
      AND user_disciplines.active = true
  );
$$;

-- 2. Dropar Policy 6 antiga
DROP POLICY IF EXISTS "Professores: visualizar paee_modules dos alunos" ON public.paee_modules;

-- 3. Recriar Policy 6 usando a função SECURITY DEFINER
CREATE POLICY "Professores: visualizar paee_modules dos alunos"
ON public.paee_modules
FOR SELECT
USING (
  public.user_can_view_paee_modules(paee_id, auth.uid())
);

-- ================================================================
-- VALIDAÇÃO
-- ================================================================
-- Esta migration:
-- ✅ NÃO altera Policies 1, 2, 3, 4, 5, 7 (inalteradas)
-- ✅ Mantém a MESMA lógica de acesso da Policy 6
-- ✅ Melhora performance e confiabilidade da Policy 6
-- ✅ Resolve problema de Andrea sem afetar outros usuários
-- ================================================================