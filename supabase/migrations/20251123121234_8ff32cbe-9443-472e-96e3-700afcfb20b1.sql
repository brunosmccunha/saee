-- =====================================================
-- RPC SEGURA PARA SALVAR MÓDULOS PEI
-- Bypassa RLS usando SECURITY DEFINER mas mantém
-- toda a lógica de permissões através de user_can_edit_pei
-- =====================================================

CREATE OR REPLACE FUNCTION public.save_pei_module_secure(
  p_pei_id UUID,
  p_module_number INTEGER,
  p_module_data JSONB,
  p_completed BOOLEAN
)
RETURNS public.pei_modules
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_row public.pei_modules;
BEGIN
  -- Validação: usuário autenticado
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  -- Validação: permissão para editar PEI
  -- Usa a MESMA função de permissão do sistema
  IF NOT user_can_edit_pei(p_pei_id) THEN
    RAISE EXCEPTION 'Usuário não tem permissão para editar este PEI';
  END IF;

  -- Upsert em pei_modules
  -- Por ser SECURITY DEFINER, bypassa RLS mas mantém permissões
  INSERT INTO public.pei_modules (
    pei_id,
    module_number,
    module_data,
    completed,
    last_updated_by
  )
  VALUES (
    p_pei_id,
    p_module_number,
    p_module_data,
    p_completed,
    v_user_id
  )
  ON CONFLICT (pei_id, module_number)
  DO UPDATE SET
    module_data = EXCLUDED.module_data,
    completed = EXCLUDED.completed,
    last_updated_by = v_user_id,
    updated_at = NOW()
  RETURNING * INTO v_row;

  RETURN v_row;
END;
$$;

-- Permissões: authenticated pode executar
GRANT EXECUTE ON FUNCTION public.save_pei_module_secure(UUID, INTEGER, JSONB, BOOLEAN)
TO authenticated;

-- Comentário para documentação
COMMENT ON FUNCTION public.save_pei_module_secure IS 
'Salva ou atualiza um módulo PEI com validação de permissões. 
Usa SECURITY DEFINER para bypasear RLS mas mantém user_can_edit_pei.';