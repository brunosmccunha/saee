-- ====================================================================
-- ADICIONAR ACESSO DE RESPONSÁVEIS AOS MÓDULOS PAEE
-- Data: 2025-11-17
-- Objetivo: Permitir que responsáveis visualizem módulos PAEE dos filhos
-- ====================================================================

-- 1. Remover política atual
DROP POLICY IF EXISTS "unified_paee_modules_access" ON paee_modules;

-- 2. Recriar política com acesso para responsáveis
CREATE POLICY "unified_paee_modules_access" ON paee_modules
FOR ALL
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_modules.paee_id
    AND (
      -- Estudante vê seus próprios módulos
      pa.student_id = auth.uid()
      
      -- Admin do grupo
      OR user_is_group_admin(auth.uid(), pa.group_id)
      
      -- CLAI do grupo
      OR EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
      
      -- Coordenador do curso
      OR EXISTS (
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
      
      -- Professor de algum PEA
      OR EXISTS (
        SELECT 1 FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pei.paee_id = pa.id
        AND pea.teacher_id = auth.uid()
      )
      
      -- ✨ NOVO: Responsável do estudante
      OR EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = pa.student_id
        AND u.responsible_id = auth.uid()
      )
    )
  )
)
WITH CHECK (
  -- Responsáveis NÃO têm permissão de escrita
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

-- 3. Comentário explicativo
COMMENT ON POLICY "unified_paee_modules_access" ON paee_modules IS 
'Política consolidada com acesso para responsáveis (leitura apenas). 
Responsáveis podem ver módulos PAEE dos seus filhos/tutelados.';