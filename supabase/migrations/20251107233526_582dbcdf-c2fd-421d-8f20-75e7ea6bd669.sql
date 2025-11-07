-- FASE 5: Limpar notificações órfãs existentes (limpeza única)

-- Deletar notificações de PAEEs que não estão mais pendentes de autorização
DELETE FROM notifications 
WHERE document_type = 'paee' 
  AND type = 'authorization_required'
  AND document_id IN (
    SELECT id FROM paees 
    WHERE authorization_status NOT IN ('pending', 'reauth_required')
  );

-- Log para verificar quantas foram deletadas
DO $$ 
DECLARE 
  deleted_count INTEGER;
BEGIN
  GET DIAGNOSTICS deleted_count = ROW_COUNT;
  RAISE NOTICE '🗑️ Deletadas % notificações órfãs de autorização', deleted_count;
END $$;