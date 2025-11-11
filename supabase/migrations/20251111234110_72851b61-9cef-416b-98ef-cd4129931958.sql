-- Corrigir histórico de autorização (authorized = true)
UPDATE paee_authorization_history
SET authorized = true
WHERE paee_id = 'bc5de145-b351-4a00-82a2-76f4defbb316'
  AND authorization_date = (
    SELECT MAX(authorization_date) 
    FROM paee_authorization_history 
    WHERE paee_id = 'bc5de145-b351-4a00-82a2-76f4defbb316'
  );

-- Limpar refusal_declaration_data do PAEE autorizado
UPDATE paees
SET refusal_declaration_data = NULL
WHERE id = 'bc5de145-b351-4a00-82a2-76f4defbb316';

-- Completar module_data do módulo 6 com dados corretos
UPDATE paee_modules
SET module_data = jsonb_build_object(
  'nome_autorizador', 'Jose Carlos',
  'cpf_autorizador', '123.456.789-00',
  'assinatura', 'José Carlos',
  'observacoes', 'Autorizo a criação do PEI.',
  'data_autorizacao', NOW()
)
WHERE paee_id = 'bc5de145-b351-4a00-82a2-76f4defbb316'
  AND module_number = 6;