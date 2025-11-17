-- PASSO 1: Criar notificação manual para Taysa sobre autorização do PEI da Alícia
-- Esta é uma inserção pontual de dados para resolver a notificação faltante

INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
VALUES (
  '128a0a2d-7ef6-499c-b3ef-d7bf051e7da4',  -- Taysa (responsável)
  'authorization_required',
  'Autorização para Criação de PEI Necessária',
  'É necessária sua autorização para criar o Plano Educacional Individualizado (PEI) de Alícia Thaís Alves de Oliveira Cunha.',
  'paee',
  '0e3e6074-12cd-4265-b736-c8edeb677b63'  -- PAEE da Alícia
);