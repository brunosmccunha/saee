-- =============================================
-- Migration: Corrigir política RLS unified_peis_insert
-- Objetivo: Permitir que Administradores de grupo e CLAI criem PEIs
-- Data: 2025-11-18
-- =============================================

-- Remove a política atual
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

-- Cria a política corrigida
CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  -- 1. System Admin sempre pode
  is_system_admin(auth.uid()) OR 
  
  -- 2. Se é o próprio coordenador do PEI
  (coordinator_id = auth.uid()) OR
  
  -- 3. Se é coordenador do curso
  (EXISTS (
    SELECT 1 FROM courses c 
    WHERE c.id = peis.course_id 
    AND c.coordenador_id = auth.uid()
  )) OR
  
  -- 4. Se é Administrador do grupo do PAEE OU CLAI do grupo
  (EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
    AND (
      -- É Administrador do grupo
      user_is_group_admin(auth.uid(), pa.group_id) OR
      -- OU é CLAI do grupo
      EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
    )
  ))
);

-- Adiciona comentário para documentação
COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'Permite inserção de PEI por: System Admin, Coordenador do PEI, Coordenador do Curso, Administrador do grupo do PAEE, ou CLAI do grupo do PAEE.';