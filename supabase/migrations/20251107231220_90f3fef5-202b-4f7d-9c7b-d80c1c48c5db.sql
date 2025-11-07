-- Recriar função delete_paee com CASTS EXPLÍCITOS em todas as comparações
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
  
  -- Verificar PEIs vinculados (CAST EXPLÍCITO)
  SELECT COUNT(*) INTO pei_count
  FROM peis
  WHERE paee_id = paee_uuid::uuid;
  
  IF pei_count > 0 THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Não é possível excluir este PAEE pois existem ' || pei_count || ' PEI(s) vinculado(s).'
    );
  END IF;
  
  -- Deletar notificações (CAST EXPLÍCITO)
  DELETE FROM notifications 
  WHERE document_id = paee_uuid::uuid 
    AND document_type = 'paee';
  
  -- Deletar módulos PAEE (CAST EXPLÍCITO)
  DELETE FROM paee_modules 
  WHERE paee_id = paee_uuid::uuid;
  
  -- Deletar histórico de autorização (CAST EXPLÍCITO)
  DELETE FROM paee_authorization_history 
  WHERE paee_id = paee_uuid::uuid;
  
  -- Deletar o PAEE (CAST EXPLÍCITO)
  DELETE FROM paees 
  WHERE id = paee_uuid::uuid;
  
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

COMMENT ON FUNCTION delete_paee(text) IS 'Deleta um PAEE e todas as suas dependências com casts explícitos para resolver conflitos de tipo nas políticas RLS.';