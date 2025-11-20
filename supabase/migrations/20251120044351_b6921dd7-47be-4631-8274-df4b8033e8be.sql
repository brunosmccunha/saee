-- Criar dados de teste para docente Andrea
-- PEA de teste e demanda manual

-- Inserir PEA de teste com teacher_id = Andrea
INSERT INTO peas (pei_discipline_id, teacher_id, prazo_conclusao, status)
VALUES (
  '650eb701-74e9-40a2-97b4-f935c47daca9',  -- PEI discipline da Alícia em Português
  '78e08c78-7336-4543-a5cc-19eca3cef2a1',  -- Andrea
  CURRENT_DATE + INTERVAL '10 days',
  'Em elaboração'
);

-- Inserir demanda manual de teste atribuída à Andrea
INSERT INTO demands (
  title,
  description,
  status,
  priority,
  assigned_to,
  created_by,
  due_date,
  paee_id,
  pei_id,
  group_id
) VALUES (
  'Revisar Plano de Atendimento Educacional - Alícia',
  'Revisar e aprovar o plano de atendimento educacional especializado para a aluna Alícia Thaís. Verificar adaptações propostas e recursos necessários.',
  'Pendente',
  'Alta',
  '78e08c78-7336-4543-a5cc-19eca3cef2a1',  -- Andrea (assigned_to)
  '78e08c78-7336-4543-a5cc-19eca3cef2a1',  -- Andrea (created_by)
  CURRENT_DATE + INTERVAL '7 days',
  '0e3e6074-12cd-4265-b736-c8edeb677b63',  -- PAEE da Alícia
  '16e81d57-bff0-456f-a098-721a002e99cd',  -- PEI da Alícia
  'e7ea0b59-2dcb-46c1-8756-0bb6f560e974'   -- Grupo João Pessoa
);