-- Função para deletar PEI e TODAS as suas dependências (alertas, comentários, notificações, RAIs, PEAs, módulos)
CREATE OR REPLACE FUNCTION delete_pei(pei_id_param uuid)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_pei_discipline_ids uuid[];
  v_pea_ids uuid[];
  v_rai_ids uuid[];
BEGIN
  -- 1. Coletar IDs de PEI_DISCIPLINES deste PEI
  SELECT ARRAY_AGG(id) INTO v_pei_discipline_ids
  FROM pei_disciplines
  WHERE pei_id = pei_id_param;
  
  -- 2. Coletar IDs de PEAs vinculados
  SELECT ARRAY_AGG(id) INTO v_pea_ids
  FROM peas
  WHERE pei_discipline_id = ANY(v_pei_discipline_ids);
  
  -- 3. Coletar IDs de RAIs vinculados
  SELECT ARRAY_AGG(id) INTO v_rai_ids
  FROM rais
  WHERE pea_id = ANY(v_pea_ids);
  
  -- 4. Deletar ALERTAS de RAIs
  IF v_rai_ids IS NOT NULL THEN
    DELETE FROM deadline_alerts 
    WHERE tipo = 'RAI' AND registro_id = ANY(v_rai_ids);
  END IF;
  
  -- 5. Deletar ALERTAS de PEAs
  IF v_pea_ids IS NOT NULL THEN
    DELETE FROM deadline_alerts 
    WHERE tipo = 'PEA' AND registro_id = ANY(v_pea_ids);
  END IF;
  
  -- 6. Deletar ALERTAS do PEI
  DELETE FROM deadline_alerts 
  WHERE tipo = 'PEI' AND registro_id = pei_id_param;
  
  -- 7. Deletar COMENTÁRIOS de RAIs
  IF v_rai_ids IS NOT NULL THEN
    DELETE FROM document_comments 
    WHERE document_type = 'rai' AND document_id = ANY(v_rai_ids);
  END IF;
  
  -- 8. Deletar COMENTÁRIOS de PEAs
  IF v_pea_ids IS NOT NULL THEN
    DELETE FROM document_comments 
    WHERE document_type = 'pea' AND document_id = ANY(v_pea_ids);
  END IF;
  
  -- 9. Deletar COMENTÁRIOS do PEI
  DELETE FROM document_comments 
  WHERE document_type = 'pei' AND document_id = pei_id_param;
  
  -- 10. Deletar NOTIFICAÇÕES do PEI
  DELETE FROM notifications 
  WHERE document_type = 'pei' AND document_id = pei_id_param;
  
  -- 11. Deletar o PEI (CASCADE deletará RAIs, PEAs, PEI_DISCIPLINES, módulos)
  DELETE FROM peis WHERE id = pei_id_param;
  
  RETURN json_build_object(
    'success', true,
    'message', 'PEI e todas as dependências deletados com sucesso',
    'deleted', json_build_object(
      'pei', 1,
      'pei_disciplines', COALESCE(array_length(v_pei_discipline_ids, 1), 0),
      'peas', COALESCE(array_length(v_pea_ids, 1), 0),
      'rais', COALESCE(array_length(v_rai_ids, 1), 0)
    )
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$;

GRANT EXECUTE ON FUNCTION delete_pei(uuid) TO authenticated;

COMMENT ON FUNCTION delete_pei(uuid) IS 
'Deleta um PEI e TODAS as suas dependências (alertas, comentários, notificações, RAIs, PEAs, módulos). Use com cuidado!';

-- Melhorar função delete_paee para permitir exclusão em cascata de PEIs
CREATE OR REPLACE FUNCTION delete_paee(paee_id_param text, force_delete_peis boolean DEFAULT false)
RETURNS json
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  pei_count integer;
  paee_uuid uuid;
  pei_record RECORD;
  delete_result json;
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
    IF NOT force_delete_peis THEN
      RETURN json_build_object(
        'success', false,
        'error', 'Não é possível excluir este PAEE pois existem ' || pei_count || ' PEI(s) vinculado(s). Use force_delete_peis=true para forçar a exclusão.'
      );
    ELSE
      -- Deletar todos os PEIs vinculados usando a função delete_pei
      FOR pei_record IN 
        SELECT id FROM peis WHERE paee_id = paee_uuid
      LOOP
        SELECT delete_pei(pei_record.id) INTO delete_result;
        
        IF NOT (delete_result->>'success')::boolean THEN
          RETURN json_build_object(
            'success', false,
            'error', 'Erro ao deletar PEI ' || pei_record.id || ': ' || (delete_result->>'error')
          );
        END IF;
      END LOOP;
    END IF;
  END IF;
  
  -- Deletar notificações do PAEE
  DELETE FROM notifications 
  WHERE document_id = paee_uuid 
    AND document_type = 'paee';
  
  -- Deletar comentários do PAEE
  DELETE FROM document_comments
  WHERE document_id = paee_uuid
    AND document_type = 'paee';
  
  -- Deletar módulos PAEE
  DELETE FROM paee_modules 
  WHERE paee_id = paee_uuid;
  
  -- Deletar histórico de autorização
  DELETE FROM paee_authorization_history 
  WHERE paee_id = paee_uuid;
  
  -- Deletar solicitações de autorização
  DELETE FROM paee_authorization_requests
  WHERE paee_id = paee_uuid;
  
  -- Deletar o PAEE
  DELETE FROM paees 
  WHERE id = paee_uuid;
  
  RETURN json_build_object(
    'success', true,
    'message', 'PAEE deletado com sucesso' || 
      CASE WHEN pei_count > 0 THEN ' (incluindo ' || pei_count || ' PEI(s))' ELSE '' END
  );
  
EXCEPTION WHEN OTHERS THEN
  RETURN json_build_object(
    'success', false,
    'error', SQLERRM
  );
END;
$$;

GRANT EXECUTE ON FUNCTION delete_paee(text, boolean) TO authenticated;

COMMENT ON FUNCTION delete_paee(text, boolean) IS 
'Deleta um PAEE e suas dependências. Se force_delete_peis=true, deleta também todos os PEIs vinculados e suas dependências (PEAs, RAIs).';

-- Trigger para deletar alertas quando PEI é deletado
CREATE OR REPLACE FUNCTION delete_pei_alerts()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM deadline_alerts 
  WHERE tipo = 'PEI' AND registro_id = OLD.id;
  
  RAISE NOTICE 'Alertas do PEI % deletados', OLD.id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_delete_pei_alerts ON peis;
CREATE TRIGGER trigger_delete_pei_alerts
  BEFORE DELETE ON peis
  FOR EACH ROW
  EXECUTE FUNCTION delete_pei_alerts();

-- Trigger para deletar alertas quando PEA é deletado
CREATE OR REPLACE FUNCTION delete_pea_alerts()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM deadline_alerts 
  WHERE tipo = 'PEA' AND registro_id = OLD.id;
  
  RAISE NOTICE 'Alertas do PEA % deletados', OLD.id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_delete_pea_alerts ON peas;
CREATE TRIGGER trigger_delete_pea_alerts
  BEFORE DELETE ON peas
  FOR EACH ROW
  EXECUTE FUNCTION delete_pea_alerts();

-- Trigger para deletar alertas quando RAI é deletado
CREATE OR REPLACE FUNCTION delete_rai_alerts()
RETURNS TRIGGER AS $$
BEGIN
  DELETE FROM deadline_alerts 
  WHERE tipo = 'RAI' AND registro_id = OLD.id;
  
  RAISE NOTICE 'Alertas do RAI % deletados', OLD.id;
  RETURN OLD;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_delete_rai_alerts ON rais;
CREATE TRIGGER trigger_delete_rai_alerts
  BEFORE DELETE ON rais
  FOR EACH ROW
  EXECUTE FUNCTION delete_rai_alerts();

COMMENT ON FUNCTION delete_pei_alerts() IS 'Deleta alertas de deadline quando um PEI é removido';
COMMENT ON FUNCTION delete_pea_alerts() IS 'Deleta alertas de deadline quando um PEA é removido';
COMMENT ON FUNCTION delete_rai_alerts() IS 'Deleta alertas de deadline quando um RAI é removido';

-- Limpar alertas órfãos existentes
DELETE FROM deadline_alerts
WHERE tipo = 'PEI' 
  AND NOT EXISTS (
    SELECT 1 FROM peis WHERE id = deadline_alerts.registro_id
  );

DELETE FROM deadline_alerts
WHERE tipo = 'PEA' 
  AND NOT EXISTS (
    SELECT 1 FROM peas WHERE id = deadline_alerts.registro_id
  );

DELETE FROM deadline_alerts
WHERE tipo = 'RAI' 
  AND NOT EXISTS (
    SELECT 1 FROM rais WHERE id = deadline_alerts.registro_id
  );