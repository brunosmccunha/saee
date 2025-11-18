-- =====================================================
-- CORREÇÃO DE SEGURANÇA: Acesso de Coordenadores por Curso
-- =====================================================
-- Objetivo: Coordenadores devem ver APENAS PAEEs/PEIs/PEAs/RAIs
-- dos cursos que coordenam, e não de todos os cursos do grupo.
-- =====================================================

-- 1. Corrigir função user_can_access_paee
-- Adicionar validação: coordenador deve ter PEI do curso que coordena
DROP FUNCTION IF EXISTS public.user_can_access_paee(uuid);

CREATE OR REPLACE FUNCTION public.user_can_access_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT (
    -- Admin do sistema
    is_system_admin(auth.uid())
    OR EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = paee_uuid
      AND (
        -- Próprio estudante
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
        -- Responsável do estudante
        OR EXISTS (
          SELECT 1 FROM users u
          WHERE u.id = pa.student_id
          AND u.responsible_id = auth.uid()
        )
        -- CORREÇÃO: Coordenador do curso (através de PEI)
        OR EXISTS (
          SELECT 1 FROM peis pei
          JOIN courses c ON c.id = pei.course_id
          WHERE pei.paee_id = pa.id
          AND c.coordenador_id = auth.uid()
        )
      )
    )
  );
$function$;

-- 2. Corrigir política RLS unified_paees_access
-- Remover cláusula que permite acesso baseado apenas em group_id
DROP POLICY IF EXISTS unified_paees_access ON paees;

CREATE POLICY unified_paees_access ON paees
FOR ALL
TO authenticated
USING (
  -- Admin do sistema
  is_system_admin(auth.uid())
  
  -- Próprio estudante
  OR (student_id = auth.uid())
  
  -- Responsável do estudante
  OR (EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id
    AND u.responsible_id = auth.uid()
  ))
  
  -- Admin do grupo
  OR (user_is_group_admin(auth.uid(), group_id))
  
  -- CLAI do grupo
  OR (EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND prof.group_id = paees.group_id
    AND prof.name = 'CLAI'
  ))
  
  -- Coordenador via PEI (valida course_id automaticamente)
  OR (EXISTS (
    SELECT 1 FROM peis p
    JOIN courses c ON c.id = p.course_id
    WHERE p.paee_id = paees.id
    AND c.coordenador_id = auth.uid()
  ))
  
  -- Docente de disciplina do PEI
  OR (EXISTS (
    SELECT 1 FROM peis p
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE p.paee_id = paees.id
    AND ud.user_id = auth.uid()
    AND ud.active = true
  ))
);

-- Comentário de validação
COMMENT ON POLICY unified_paees_access ON paees IS 
'Coordenadores podem acessar PAEEs apenas de cursos que coordenam (via peis.course_id)';

-- =====================================================
-- FIM DA CORREÇÃO
-- =====================================================