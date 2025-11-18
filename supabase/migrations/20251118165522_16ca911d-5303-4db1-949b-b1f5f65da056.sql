-- ========================================
-- CORREÇÃO DE ACESSO DO COORDENADOR
-- Permitir coordenadores verem PAEEs de estudantes do curso
-- e restringir visualização de disciplinas
-- ========================================

-- 1. Corrigir user_can_access_paee para incluir verificação por vínculos
CREATE OR REPLACE FUNCTION user_can_access_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = paee_uuid
    AND (
      -- Admin sistema
      is_system_admin(v_user_id)
      OR
      -- Próprio estudante
      pa.student_id = v_user_id
      OR
      -- Admin de grupo
      user_is_group_admin(v_user_id, pa.group_id)
      OR
      -- CLAI do grupo
      EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = v_user_id
          AND p.name = 'CLAI'
          AND p.group_id = pa.group_id
      )
      OR
      -- Responsável do estudante
      EXISTS (
        SELECT 1
        FROM users u
        WHERE u.id = pa.student_id
          AND u.responsible_id = v_user_id
      )
      OR
      -- ✅ NOVO: Coordenador de curso (via vínculos - INDEPENDENTE de PEI existir)
      EXISTS (
        SELECT 1
        FROM user_bonds ub
        JOIN courses c ON c.id = ub.course_id
        WHERE ub.user_id = pa.student_id
          AND ub.type = 'Estudante'
          AND ub.active = true
          AND c.coordenador_id = v_user_id
      )
      OR
      -- Coordenador de curso (via PEIs já criados)
      EXISTS (
        SELECT 1
        FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
          AND c.coordenador_id = v_user_id
      )
      OR
      -- Docente de disciplina vinculada (via PEI → PEA)
      EXISTS (
        SELECT 1
        FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
        WHERE pei.paee_id = pa.id
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$function$;

-- 2. Remover política permissiva de disciplinas
-- Esta política permitia que qualquer usuário autenticado visse todas as disciplinas ativas
DROP POLICY IF EXISTS authenticated_see_active_disciplines ON disciplines;

-- ========================================
-- FIM DA MIGRAÇÃO
-- Resultado esperado:
-- - Giovanni (coordenador) verá Alícia (estudante sem PEI) no menu PAEE/PEI
-- - Giovanni verá apenas as 50 disciplinas do curso Informática (não todas as 98)
-- - Giovanni verá deadline_alerts dos estudantes do curso Informática
-- ========================================