-- Remover constraint antiga
ALTER TABLE paees DROP CONSTRAINT IF EXISTS paees_authorization_status_check;

-- Adicionar nova constraint com todos os status do fluxo de 3 etapas
ALTER TABLE paees ADD CONSTRAINT paees_authorization_status_check 
  CHECK (authorization_status IN (
    'draft',
    'pending_authorization',
    'authorization_draft',
    'denied',
    'authorized',
    'deactivated'
  ));