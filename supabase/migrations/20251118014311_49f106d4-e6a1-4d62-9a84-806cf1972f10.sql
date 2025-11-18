-- =============================================
-- Migration: Corrigir política RLS unified_peis_insert (v2)
-- Objetivo: Garantir que Administradores do grupo possam criar PEIs
-- Problema: A política estava usando verificação de nome de perfil em vez da função user_is_group_admin
-- Data: 2025-11-18
-- =============================================

-- Remove a política atual
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

-- Cria a política corrigida
-- IMPORTANTE: user_is_group_admin() já verifica se o usuário tem perfil "Administradores" no grupo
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
  
  -- 4. Se é Administrador do grupo do PAEE (usando a função correta)
  (EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
    AND user_is_group_admin(auth.uid(), pa.group_id)
  )) OR
  
  -- 5. Se é CLAI do grupo do PAEE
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
'Permite inserção de PEI por: System Admin, Coordenador do PEI, Coordenador do Curso, Administrador do grupo do PAEE (via user_is_group_admin), ou CLAI do grupo do PAEE.';