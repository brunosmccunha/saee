-- Atualizar registros cancelados existentes sem cancelled_at
UPDATE paee_authorization_requests 
SET cancelled_at = COALESCE(updated_at, created_at)
WHERE status IN ('cancelled_by_admin', 'cancelled_by_authorizer') 
AND cancelled_at IS NULL;