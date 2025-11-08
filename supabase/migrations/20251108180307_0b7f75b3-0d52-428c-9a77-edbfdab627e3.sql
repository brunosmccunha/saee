-- ============================================================================
-- MIGRAÇÃO: Corrigir política RLS de INSERT para Coordenadores/CLAI/Admins
-- OBJETIVO: Remover validação de course_id específico durante INSERT
-- GARANTIA: Admin Global não é afetado (tem política própria)
-- ============================================================================

-- ============================================================================
-- ROLLBACK COMPLETO (executar em caso de problemas)
-- ============================================================================
/*
DROP POLICY IF EXISTS "Coordenadores, CLAI e Admins podem criar PEI" ON peis;

CREATE POLICY "Coordenadores, CLAI e Admins podem criar PEI"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_id
      AND (
        EXISTS (
          SELECT 1 FROM courses c
          JOIN users u ON u.id = c.coordenador_id
          WHERE c.id = course_id AND u.email = (auth.jwt() ->> 'email'::text)
        )
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
      )
  )
);
*/
-- ============================================================================

-- Remover política atual (com validação incorreta de course_id)
DROP POLICY IF EXISTS "Coordenadores, CLAI e Admins podem criar PEI" ON peis;

-- Recriar política corrigida (sem validação de course_id específico durante INSERT)
CREATE POLICY "Coordenadores, CLAI e Admins podem criar PEI"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  -- Validar apenas paee_id e permissões no grupo
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_id
      AND (
        -- Membro da CLAI do grupo
        user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR
        -- Administrador do grupo
        is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR
        -- Coordenador de QUALQUER curso no grupo (não valida course_id específico)
        EXISTS (
          SELECT 1 FROM courses c
          JOIN users u ON u.id = c.coordenador_id
          WHERE c.group_id = pa.group_id
            AND u.email = (auth.jwt() ->> 'email'::text)
        )
      )
  )
);

-- ============================================================================
-- VERIFICAÇÃO DE INTEGRIDADE
-- ============================================================================
-- Após esta migração:
-- ✅ Admin Global: política própria de INSERT (não afetado)
-- ✅ Coordenadores: podem criar PEIs se forem coordenadores de qualquer curso no grupo
-- ✅ CLAI: podem criar PEIs se pertencerem ao grupo do PAEE
-- ✅ Admins de grupo: podem criar PEIs se pertencerem ao grupo do PAEE
-- ✅ Validação flexível: não requer course_id específico durante INSERT
-- ✅ Rollback disponível (comentários acima)
-- ============================================================================