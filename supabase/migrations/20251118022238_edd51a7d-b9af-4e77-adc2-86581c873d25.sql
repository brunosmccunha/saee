-- =============================================
-- Migration: FIX RLS com SECURITY DEFINER function
-- Problema: Subqueries em WITH CHECK podem falhar por falta de permissão SELECT
-- Solução: Função SECURITY DEFINER que bypass RLS para validações
-- Data: 2025-11-18
-- =============================================

-- Criar função de validação com SECURITY DEFINER (bypass RLS)
CREATE OR REPLACE FUNCTION can_insert_pei(
  p_paee_id UUID,
  p_course_id UUID,
  p_user_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_paee_group_id UUID;
  v_course_group_id UUID;
  v_is_admin BOOLEAN;
  v_is_coordinator BOOLEAN;
BEGIN
  -- Buscar group_id do PAEE
  SELECT group_id INTO v_paee_group_id
  FROM paees
  WHERE id = p_paee_id;
  
  -- Buscar group_id do CURSO
  SELECT group_id INTO v_course_group_id
  FROM courses
  WHERE id = p_course_id;
  
  -- VALIDAÇÃO 1: PAEE e CURSO devem estar no MESMO grupo
  IF v_paee_group_id IS NULL OR v_course_group_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  IF v_paee_group_id != v_course_group_id THEN
    RETURN FALSE;
  END IF;
  
  -- VALIDAÇÃO 2: Usuário deve ser Admin/CLAI do grupo OU coordenador do curso
  
  -- Verificar se é Admin ou CLAI do grupo
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id
    AND p.group_id = v_paee_group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) INTO v_is_admin;
  
  -- Verificar se é coordenador do curso
  SELECT EXISTS (
    SELECT 1
    FROM courses
    WHERE id = p_course_id
    AND coordenador_id = p_user_id
  ) INTO v_is_coordinator;
  
  -- Retornar TRUE se for admin/CLAI OU coordenador
  RETURN v_is_admin OR v_is_coordinator;
END;
$$;

-- Recriar política usando a função SECURITY DEFINER
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid()) 
  OR 
  can_insert_pei(paee_id, course_id, auth.uid())
);

COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'[FIX v6] Usa função SECURITY DEFINER para validar inserção de PEI.
Garante isolamento de grupo e permissões corretas sem problemas de RLS nas subqueries.';

COMMENT ON FUNCTION can_insert_pei IS 
'Valida se usuário pode inserir PEI: (1) paee e course no mesmo grupo, (2) user é Admin/CLAI do grupo OU coordenador.';