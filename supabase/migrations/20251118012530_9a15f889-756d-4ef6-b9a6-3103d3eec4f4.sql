-- =============================================
-- Migration: Corrigir função can_create_pei_v2
-- Objetivo: Permitir que Administradores de grupo criem PEIs
-- Data: 2025-11-18
-- =============================================

-- Remove todas as versões da função can_create_pei_v2
DROP FUNCTION IF EXISTS can_create_pei_v2(uuid, uuid);
DROP FUNCTION IF EXISTS can_create_pei_v2(uuid, uuid, uuid);

-- Cria a função atualizada com assinatura correta
CREATE FUNCTION can_create_pei_v2(
  _paee_id uuid,
  _course_id uuid,
  _user_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_group_id uuid;
  v_is_admin boolean;
  v_is_clai boolean;
  v_is_coordinator boolean;
BEGIN
  -- 1. Global Admin sempre pode
  IF is_system_admin(_user_id) THEN
    RETURN true;
  END IF;

  -- Busca o group_id do PAEE
  SELECT group_id INTO v_group_id
  FROM paees
  WHERE id = _paee_id;

  IF v_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- 2. Verifica se é Administrador do grupo
  v_is_admin := user_is_group_admin(_user_id, v_group_id);
  IF v_is_admin THEN
    RETURN true;
  END IF;

  -- 3. Verifica se é CLAI do grupo
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.name = 'CLAI'
      AND p.group_id = v_group_id
  ) INTO v_is_clai;

  IF v_is_clai THEN
    RETURN true;
  END IF;

  -- 4. Verifica se é coordenador do curso
  SELECT EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.id = _course_id
      AND c.coordenador_id = _user_id
  ) INTO v_is_coordinator;

  RETURN v_is_coordinator;
END;
$$;

-- Adiciona comentário para documentação
COMMENT ON FUNCTION can_create_pei_v2(uuid, uuid, uuid) IS 
'Verifica se usuário pode criar PEI para um PAEE em determinado curso. 
Permite: Global Admin, Administradores do grupo, CLAI do grupo, ou Coordenador do curso.';