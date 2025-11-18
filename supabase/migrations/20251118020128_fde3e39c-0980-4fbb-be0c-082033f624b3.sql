-- =============================================
-- Migration: FIX DEFINITIVO - Política RLS unified_peis_insert
-- Problema: WITH CHECK com EXISTS não resolve peis.* corretamente em INSERT
-- Solução: Usar subqueries diretas com comparação de valores
-- Data: 2025-11-18
-- =============================================

DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid()) OR
  (
    -- CRÍTICO: Validar que PAEE e CURSO pertencem ao MESMO grupo
    (SELECT pa.group_id FROM paees pa WHERE pa.id = paee_id) = 
    (SELECT c.group_id FROM courses c WHERE c.id = course_id)
    
    AND
    
    -- CRÍTICO: Validar que USUÁRIO tem permissão nesse grupo
    (
      -- Opção 1: É Administrador ou CLAI do grupo do PAEE
      (paee_id IN (
        SELECT pa.id FROM paees pa
        JOIN user_profiles up ON up.user_id = auth.uid()
        JOIN profiles p ON p.id = up.profile_id
        WHERE p.group_id = pa.group_id
        AND p.name IN ('Administradores', 'CLAI')
      ))
      OR
      -- Opção 2: É coordenador do curso
      (course_id IN (
        SELECT c.id FROM courses c
        WHERE c.coordenador_id = auth.uid()
      ))
    )
  )
);

COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'[FIX v5] Permite INSERT de PEI com ISOLAMENTO DE GRUPO usando subqueries diretas.
Valida: (1) paee.group_id = course.group_id, (2) user é Admin/CLAI do grupo OU coordenador do curso.
Evita problemas de resolução de peis.* em WITH CHECK usando subqueries simples.';