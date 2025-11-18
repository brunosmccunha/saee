-- =============================================
-- Migration: Simplificar política RLS unified_peis_insert (v4 - FINAL FIX)
-- Objetivo: Usar subquery direta no IN ao invés de EXISTS com função
-- Problema: EXISTS com SECURITY DEFINER pode ter problemas de avaliação em WITH CHECK
-- Data: 2025-11-18
-- =============================================

-- Remove a política atual
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

-- Cria a política simplificada usando IN com subquery
CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  -- 1. System Admin sempre pode
  is_system_admin(auth.uid()) OR 
  
  -- 2. Se é coordenador do curso
  (peis.course_id IN (
    SELECT c.id FROM courses c 
    WHERE c.coordenador_id = auth.uid()
  )) OR
  
  -- 3. Se o PAEE pertence a um grupo onde o usuário é Administrador ou CLAI
  (peis.paee_id IN (
    SELECT pa.id FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = pa.group_id
    AND p.name IN ('Administradores', 'CLAI')
  ))
);

-- Adiciona comentário para documentação
COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'Permite inserção de PEI por: System Admin, Coordenador do Curso, ou Administrador/CLAI do grupo do PAEE.
Usa subquery com IN ao invés de EXISTS para melhor compatibilidade com WITH CHECK.';