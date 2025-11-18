-- =============================================
-- Migration: Corrigir política RLS unified_peis_insert (v3 - FINAL)
-- Objetivo: Remover verificação incorreta de coordinator_id em WITH CHECK
-- Problema: WITH CHECK não pode referenciar peis.coordinator_id durante INSERT
-- Data: 2025-11-18
-- =============================================

-- Remove a política atual
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

-- Cria a política corrigida sem referência a coordinator_id
-- Durante INSERT, coordinator_id ainda não existe na linha sendo inserida
CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  -- 1. System Admin sempre pode
  is_system_admin(auth.uid()) OR 
  
  -- 2. Se é coordenador do curso (verifica na tabela courses)
  (EXISTS (
    SELECT 1 FROM courses c 
    WHERE c.id = peis.course_id 
    AND c.coordenador_id = auth.uid()
  )) OR
  
  -- 3. Se é Administrador do grupo do PAEE (usando a função correta)
  (EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
    AND user_is_group_admin(auth.uid(), pa.group_id)
  )) OR
  
  -- 4. Se é CLAI do grupo do PAEE
  (EXISTS (
    SELECT 1 FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = peis.paee_id
    AND p.name = 'CLAI'
    AND p.group_id = pa.group_id
  ))
);

-- Adiciona comentário para documentação
COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'Permite inserção de PEI por: System Admin, Coordenador do Curso, Administrador do grupo do PAEE (via user_is_group_admin), ou CLAI do grupo do PAEE.
IMPORTANTE: Não verifica coordinator_id pois esse valor ainda não existe durante INSERT.';