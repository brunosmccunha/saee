-- ========================================
-- CORREÇÃO COMPLETA DE ACESSO DO COORDENADOR
-- Parte 2: paee_modules e disciplines
-- ========================================

-- 1. Corrigir RLS de paee_modules para incluir coordenadores via vínculos
DROP POLICY IF EXISTS unified_paee_modules_access ON paee_modules;

CREATE POLICY unified_paee_modules_access
ON paee_modules FOR ALL
TO public
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = paee_modules.paee_id
    AND (
      -- Próprio estudante
      pa.student_id = auth.uid()
      OR
      -- Admin de grupo
      user_is_group_admin(auth.uid(), pa.group_id)
      OR
      -- CLAI do grupo
      EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
          AND p.name = 'CLAI'
          AND p.group_id = pa.group_id
      )
      OR
      -- Responsável do estudante
      EXISTS (
        SELECT 1
        FROM users u
        WHERE u.id = pa.student_id
          AND u.responsible_id = auth.uid()
      )
      OR
      -- ✅ ADICIONAR: Coordenador via vínculos (INDEPENDENTE de PEI)
      EXISTS (
        SELECT 1
        FROM user_bonds ub
        JOIN courses c ON c.id = ub.course_id
        WHERE ub.user_id = pa.student_id
          AND ub.type = 'Estudante'
          AND ub.active = true
          AND c.coordenador_id = auth.uid()
      )
      OR
      -- Coordenador via PEI existente
      EXISTS (
        SELECT 1
        FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
          AND c.coordenador_id = auth.uid()
      )
      OR
      -- Docente via PEA
      EXISTS (
        SELECT 1
        FROM peis pei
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
    SELECT 1
    FROM paees pa
    WHERE pa.id = paee_modules.paee_id
    AND (
      user_is_group_admin(auth.uid(), pa.group_id)
      OR EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
          AND p.name = 'CLAI'
          AND p.group_id = pa.group_id
      )
      OR EXISTS (
        SELECT 1
        FROM user_bonds ub
        JOIN courses c ON c.id = ub.course_id
        WHERE ub.user_id = pa.student_id
          AND ub.type = 'Estudante'
          AND ub.active = true
          AND c.coordenador_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1
        FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
          AND c.coordenador_id = auth.uid()
      )
      OR EXISTS (
        SELECT 1
        FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pei.paee_id = pa.id
          AND pea.teacher_id = auth.uid()
      )
    )
  )
);

-- 2. Corrigir RLS de disciplines - Remover Coordenadores da política permissiva
DROP POLICY IF EXISTS group_admins_view_all_disciplines ON disciplines;

CREATE POLICY group_admins_view_all_disciplines
ON disciplines FOR SELECT
TO public
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      -- ✅ REMOVIDO: 'Coordenadores de Cursos'
      AND p.name = ANY (ARRAY['Administradores', 'CLAI'])
      AND p.group_id = disciplines.group_id
  )
);

-- 3. Criar política específica para coordenadores verem disciplinas dos seus cursos
DROP POLICY IF EXISTS coordinators_view_own_course_disciplines ON disciplines;

CREATE POLICY coordinators_view_own_course_disciplines
ON disciplines FOR SELECT
TO public
USING (
  EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = disciplines.id
      AND c.coordenador_id = auth.uid()
      AND disciplines.active = true
  )
);

-- ========================================
-- FIM DA MIGRAÇÃO COMPLETA
-- Resultado esperado:
-- - Giovanni verá 6/6 módulos completos do PAEE de Alícia
-- - Giovanni verá apenas 50 disciplinas (do curso Informática)
-- - Dashboard mostrará 1 PAEE
-- - Deadline alerts aparecerão automaticamente
-- ========================================