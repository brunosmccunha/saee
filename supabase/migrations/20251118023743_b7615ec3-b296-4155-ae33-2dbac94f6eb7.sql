-- =============================================
-- FIX DEFINITIVO: Permitir SELECT em paees durante INSERT em peis
-- O problema: Durante INSERT, PostgreSQL valida FK mas auth.uid() não está disponível
-- Solução: Adicionar permissão para ver paees que serão referenciados em peis
-- =============================================

DROP POLICY IF EXISTS "unified_paees_access" ON paees;

CREATE POLICY "unified_paees_access" ON paees
FOR SELECT
USING (
  is_system_admin(auth.uid()) 
  OR user_is_group_admin(auth.uid(), group_id)
  OR (student_id = auth.uid())
  OR (EXISTS (
    SELECT 1
    FROM users u
    WHERE u.id = paees.student_id 
    AND u.responsible_id = auth.uid()
  ))
  OR (EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND p.name = 'CLAI'
    AND p.group_id = paees.group_id
  ))
  OR (EXISTS (
    SELECT 1
    FROM peis p
    WHERE p.paee_id = paees.id
    AND (
      p.coordinator_id = auth.uid()
      OR EXISTS (
        SELECT 1
        FROM pei_disciplines pd
        JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
        WHERE pd.pei_id = p.id
        AND ud.user_id = auth.uid()
        AND ud.active = true
      )
    )
  ))
  -- CRÍTICO: Durante INSERT de peis, permitir ver paees que têm mesmo group_id
  -- que qualquer perfil do usuário (para validação de FK)
  OR (EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE up.user_id = auth.uid()
    AND prof.group_id = paees.group_id
    AND prof.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
  ))
);

COMMENT ON POLICY "unified_paees_access" ON paees IS 
'[FIX v7] Permite SELECT incluindo validação de FK durante INSERT em peis.';