-- Criar função RPC para gerenciar pei_disciplines com segurança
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
  v_user_id uuid := auth.uid();
  v_discipline_id text;
  v_result public.pei_disciplines;
BEGIN
  -- Validar autenticação
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  -- Validar permissão usando a função centralizada
  IF NOT user_can_edit_pei(p_pei_id) THEN
    RAISE EXCEPTION 'Usuário não tem permissão para editar este PEI';
  END IF;

  -- Inserir cada disciplina
  FOREACH v_discipline_id IN ARRAY p_discipline_ids
  LOOP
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
    RETURNING * INTO v_result;
    
    RETURN NEXT v_result;
  END LOOP;

  RETURN;
END;
$$;

-- Conceder permissão de execução
GRANT EXECUTE ON FUNCTION public.manage_pei_disciplines_secure(uuid, text[], uuid) TO authenticated;