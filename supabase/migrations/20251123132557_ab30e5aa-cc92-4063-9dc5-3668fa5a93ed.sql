-- =========================================================================
-- CORREÇÃO: Unifica manage_pei_disciplines_secure com assinatura única
-- Remove ambiguidade entre versões text[] e uuid[]
-- =========================================================================

-- 1. Remover todas as versões existentes da função
DROP FUNCTION IF EXISTS public.manage_pei_disciplines_secure(uuid, text[], uuid);
DROP FUNCTION IF EXISTS public.manage_pei_disciplines_secure(uuid, uuid[], uuid);

-- 2. Recriar com assinatura única usando text[]
CREATE OR REPLACE FUNCTION public.manage_pei_disciplines_secure(
  p_pei_id uuid,
  p_discipline_ids text[],
  p_created_by uuid
)
RETURNS SETOF public.pei_disciplines
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_discipline_id text;
  v_result public.pei_disciplines;
BEGIN
  -- Validar que o usuário está autenticado
  IF auth.uid() IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  -- Validar permissão para editar o PEI
  IF NOT user_can_edit_pei(p_pei_id) THEN
    RAISE EXCEPTION 'Sem permissão para editar este PEI';
  END IF;

  -- Inserir cada disciplina (ignorar duplicatas)
  FOREACH v_discipline_id IN ARRAY p_discipline_ids LOOP
    INSERT INTO public.pei_disciplines (
      pei_id,
      discipline_id,
      needs_adaptation,
      created_by
    )
    VALUES (
      p_pei_id,
      v_discipline_id::uuid,
      true,
      p_created_by
    )
    ON CONFLICT (pei_id, discipline_id) DO NOTHING
    RETURNING * INTO v_result;

    -- Retornar apenas registros novos (não conflitados)
    IF v_result.id IS NOT NULL THEN
      RETURN NEXT v_result;
    END IF;
  END LOOP;

  RETURN;
END;
$$;

-- 3. Conceder permissão de execução
GRANT EXECUTE ON FUNCTION public.manage_pei_disciplines_secure(uuid, text[], uuid) TO authenticated;

-- 4. Comentário para documentação
COMMENT ON FUNCTION public.manage_pei_disciplines_secure(uuid, text[], uuid) IS 
'Gerencia disciplinas de um PEI de forma segura. Aceita array de discipline_ids como text[] e converte internamente. Ignora duplicatas usando ON CONFLICT.';