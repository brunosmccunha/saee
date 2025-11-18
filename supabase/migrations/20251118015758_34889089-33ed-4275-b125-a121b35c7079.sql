-- =============================================
-- Migration: Correção de Segurança - Isolamento entre Grupos na política unified_peis_insert
-- Objetivo: Validar que PAEE, Curso e Usuário pertencem ao MESMO grupo
-- Problema: Política anterior permitia criação cross-group
-- Data: 2025-11-18
-- =============================================

-- Remove a política atual
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

-- Cria a política com ISOLAMENTO DE GRUPO
CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  -- 1. System Admin sempre pode
  is_system_admin(auth.uid()) OR
  
  -- 2. Validação com ISOLAMENTO DE GRUPO
  EXISTS (
    SELECT 1
    FROM paees pa
    INNER JOIN courses c ON c.id = peis.course_id
    INNER JOIN user_profiles up ON up.user_id = auth.uid()
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = peis.paee_id
    -- CRÍTICO: Validar que PAEE e CURSO estão no MESMO grupo
    AND pa.group_id = c.group_id
    -- CRÍTICO: Validar que o USUÁRIO pertence a esse grupo
    AND p.group_id = pa.group_id
    -- Permitir: Administradores, CLAI, ou Coordenador do curso
    AND (
      p.name IN ('Administradores', 'CLAI')
      OR c.coordenador_id = auth.uid()
    )
  )
);

-- Adiciona comentário para documentação
COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'Permite inserção de PEI com ISOLAMENTO DE GRUPO: System Admin, ou usuários que sejam Administrador/CLAI/Coordenador do curso no MESMO grupo do PAEE e do Curso. Garante que pa.group_id = c.group_id = p.group_id.';