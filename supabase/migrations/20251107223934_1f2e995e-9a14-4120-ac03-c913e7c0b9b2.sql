-- Adicionar 'draft' aos valores permitidos de authorization_status
ALTER TABLE paees 
DROP CONSTRAINT IF EXISTS paees_authorization_status_check;

ALTER TABLE paees 
ADD CONSTRAINT paees_authorization_status_check 
CHECK (authorization_status IN ('draft', 'pending', 'authorized', 'denied', 'revoked'));

COMMENT ON COLUMN paees.authorization_status IS 
'Status de autorização: draft (rascunho, aguardando envio), pending (aguardando autorização), authorized (autorizado), denied (negado), revoked (revogado)';