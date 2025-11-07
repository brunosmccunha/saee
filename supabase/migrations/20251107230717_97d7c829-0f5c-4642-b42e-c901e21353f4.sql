-- Dropar função antiga que aceita UUID
DROP FUNCTION IF EXISTS delete_paee(uuid);

-- Criar nova função que aceita TEXT
CREATE OR REPLACE FUNCTION delete_paee(paee_id_param text)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pei_count integer;
  paee_uuid uuid;
BEGIN
  -- Validar e converter TEXT para UUID
  BEGIN
    paee_uuid := paee_id_param::uuid;
  EXCEPTION WHEN invalid_text_representation THEN
    RETURN json_build_object(
      'success', false,
      'error', 'ID inválido: não é um UUID válido'
    );
  END;
  
  -- Verificar PEIs vinculados
  SELECT COUNT(*) INTO pei_count
  FROM peis
  WHERE paee_id = paee_uuid;
  
  IF pei_count > 0 THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Não é possível excluir este PAEE pois existem ' || pei_count || ' PEI(s) vinculado(s).'
    );
  END IF;
  
  -- Deletar notificações
  DELETE FROM notifications 
  WHERE document_id = paee_uuid 
    AND document_type = 'paee';
  
  -- Deletar módulos PAEE
  DELETE FROM paee_modules 
  WHERE paee_id = paee_uuid;
  
  -- Deletar histórico de autorização
  DELETE FROM paee_authorization_history 
  WHERE paee_id = paee_uuid;
  
  -- Deletar o PAEE
  DELETE FROM paees 
  WHERE id = paee_uuid;
  
  RETURN json_build_object(
    'success', true,
    'message', 'PAEE deletado com sucesso'
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$;

GRANT EXECUTE ON FUNCTION delete_paee(text) TO authenticated;

COMMENT ON FUNCTION delete_paee(text) IS 'Deleta um PAEE e todas as suas dependências. Aceita UUID como texto.';