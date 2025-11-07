-- Criar função RPC para deletar PAEE com todas as dependências
CREATE OR REPLACE FUNCTION delete_paee(paee_id_param uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pei_count integer;
  result json;
BEGIN
  -- 1. Verificar se há PEIs vinculados
  SELECT COUNT(*) INTO pei_count
  FROM peis
  WHERE paee_id = paee_id_param;
  
  IF pei_count > 0 THEN
    RETURN json_build_object(
      'success', false,
      'error', 'Não é possível excluir este PAEE pois existem ' || pei_count || ' PEI(s) vinculado(s). Exclua os PEIs primeiro ou entre em contato com o suporte.'
    );
  END IF;
  
  -- 2. Deletar notificações
  DELETE FROM notifications
  WHERE document_id = paee_id_param
    AND document_type = 'paee';
  
  -- 3. Deletar módulos PAEE
  DELETE FROM paee_modules
  WHERE paee_id = paee_id_param;
  
  -- 4. Deletar histórico de autorização
  DELETE FROM paee_authorization_history
  WHERE paee_id = paee_id_param;
  
  -- 5. Deletar o PAEE
  DELETE FROM paees
  WHERE id = paee_id_param;
  
  -- 6. Retornar sucesso
  RETURN json_build_object(
    'success', true,
    'message', 'PAEE e todas as dependências deletados com sucesso'
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$;

-- Permitir que usuários autenticados chamem a função
GRANT EXECUTE ON FUNCTION delete_paee(uuid) TO authenticated;

COMMENT ON FUNCTION delete_paee(uuid) IS 
'Deleta um PAEE e todas as suas dependências (notificações, módulos, histórico). Bloqueia se houver PEIs vinculados.';