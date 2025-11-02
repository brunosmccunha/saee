-- Atualizar função bond_is_in_use para ser menos restritiva
-- Apenas bloqueia vínculos que foram realmente usados historicamente ou estão em uso ativo
CREATE OR REPLACE FUNCTION public.bond_is_in_use(
  p_user_id uuid, 
  p_bond_type text, 
  p_bond_identifier text
)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_bond_id uuid;
  v_used_in_history boolean;
BEGIN
  -- Buscar bond_id e verificar histórico
  SELECT id, used_in_history INTO v_bond_id, v_used_in_history
  FROM user_bonds
  WHERE user_id = p_user_id
    AND type = p_bond_type
    AND identifier = p_bond_identifier
  LIMIT 1;

  -- Se marcado como usado no histórico, está em uso (permanente)
  IF v_used_in_history = true THEN
    RETURN TRUE;
  END IF;

  -- APENAS VERIFICAÇÕES DE USO ATIVO ATUAL:
  
  -- 1. Verificar se há PEI vinculado ao bond
  IF EXISTS (SELECT 1 FROM peis WHERE bond_id = v_bond_id) THEN
    RETURN TRUE;
  END IF;
  
  -- 2. Para estudantes: verificar se há PAEE ATIVO (não cancelado)
  IF p_bond_type = 'Estudante' THEN
    IF EXISTS (
      SELECT 1 FROM paees 
      WHERE student_id = p_user_id 
        AND status != 'Cancelado'
    ) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  -- NÃO bloquear por:
  -- - user_disciplines (professor pode editar vínculo mesmo lecionando)
  -- - courses.coordenador_id (coordenador pode atualizar seus dados)
  
  RETURN FALSE;
END;
$$;