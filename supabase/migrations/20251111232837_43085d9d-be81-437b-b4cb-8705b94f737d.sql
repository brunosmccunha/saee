
-- Cancelar solicitações duplicadas do PAEE bc5de145-b351-4a00-82a2-76f4defbb316
-- Manter apenas a mais recente (cad184cc-79f6-4732-b8f7-e629aacc369b)
UPDATE paee_authorization_requests
SET status = 'cancelled_by_admin'
WHERE paee_id = 'bc5de145-b351-4a00-82a2-76f4defbb316'::uuid
AND status = 'pending_authorization'
AND id IN (
  '14a9d8fa-08d5-461a-822d-4f043b10fd64'::uuid,
  '32e3080c-665c-4b9c-8c68-221acfa765ef'::uuid,
  '256ee22a-75f9-4e3c-a9e5-0dd03a0a1532'::uuid,
  'cf297994-acc9-433f-96e9-0d90516a46ca'::uuid
);
