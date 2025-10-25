-- Criação de dados de teste completos: PAEE → PEI → PEA → RAI

-- 1. Criar PAEE para estudante Cássia
INSERT INTO paees (
  id,
  student_id,
  group_id,
  status,
  created_by
) VALUES (
  'a1111111-1111-1111-1111-111111111111'::uuid,
  'd04268c5-7a6c-49bc-97f4-be3df6317180'::uuid,
  'e7ea0b59-2dcb-46c1-8756-0bb6f560e974'::uuid,
  'Autorizado',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);

-- 2. Criar PEI vinculado ao PAEE
INSERT INTO peis (
  id,
  paee_id,
  course_period_id,
  school_year,
  school_semester,
  turno,
  coordinator_id,
  bond_id,
  status,
  created_by
) VALUES (
  'b2222222-2222-2222-2222-222222222222'::uuid,
  'a1111111-1111-1111-1111-111111111111'::uuid,
  'f631f2a5-166a-4aa5-9e6f-afa476a393e9'::uuid,
  2025,
  '2025.1',
  'Matutino',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid,
  '203e2286-71f2-4eee-9914-f018cd2fe268'::uuid,
  'Em elaboração',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);

-- 3. Vincular disciplinas ao PEI
INSERT INTO pei_disciplines (
  id,
  pei_id,
  discipline_id,
  needs_adaptation,
  justification,
  created_by
) VALUES 
(
  'c3333333-3333-3333-3333-333333333333'::uuid,
  'b2222222-2222-2222-2222-222222222222'::uuid,
  'e8ba95b3-12ee-4cf4-9ad1-9fecf8fddebe'::uuid,
  true,
  'Necessita adaptação de metodologia para melhor compreensão dos conceitos',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
),
(
  'd4444444-4444-4444-4444-444444444444'::uuid,
  'b2222222-2222-2222-2222-222222222222'::uuid,
  '393c5836-4bf5-47b5-acdd-210ad45effcb'::uuid,
  true,
  'Necessita adaptação de material didático e tempo estendido para atividades',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);

-- 4. Criar PEA para a primeira disciplina
INSERT INTO peas (
  id,
  pei_discipline_id,
  teacher_id,
  status,
  created_by
) VALUES (
  'e5555555-5555-5555-5555-555555555555'::uuid,
  'c3333333-3333-3333-3333-333333333333'::uuid,
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid,
  'Em elaboração',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);

-- 5. Criar módulo do PEA com dados preenchidos
INSERT INTO pea_modules (
  id,
  pea_id,
  module_number,
  module_data,
  completed,
  last_updated_by
) VALUES (
  'f6666666-6666-6666-6666-666666666666'::uuid,
  'e5555555-5555-5555-5555-555555555555'::uuid,
  1,
  '{
    "objetivo_geral": "Desenvolver competências em comunicação organizacional adaptadas às necessidades específicas do estudante",
    "objetivos_especificos": "- Compreender os fundamentos da comunicação organizacional\n- Identificar canais de comunicação\n- Desenvolver habilidades de comunicação escrita e oral",
    "conteudos_programaticos": "1. Introdução à comunicação organizacional\n2. Tipos de comunicação\n3. Comunicação interna e externa\n4. Ferramentas de comunicação",
    "metodologia": "Aulas expositivas com recursos visuais ampliados, atividades práticas em grupo com tempo estendido, estudos de caso adaptados",
    "avaliacao": "Avaliação contínua através de participação em aula, trabalhos práticos com prazo estendido, apresentações orais com apoio visual",
    "bibliografia_basica": "KUNSCH, Margarida. Planejamento de Relações Públicas na Comunicação Integrada. São Paulo: Summus, 2003.",
    "bibliografia_complementar": "TORQUATO, Gaudêncio. Comunicação Empresarial/Comunicação Institucional. São Paulo: Summus, 2002."
  }'::jsonb,
  true,
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);

-- 6. Criar RAI vinculado ao PEA
INSERT INTO rais (
  id,
  pea_id,
  status,
  created_by
) VALUES (
  'a7777777-7777-7777-7777-777777777777'::uuid,
  'e5555555-5555-5555-5555-555555555555'::uuid,
  'Em elaboração',
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);

-- 7. Criar módulo do RAI com registro de atividades
INSERT INTO rai_modules (
  id,
  rai_id,
  module_number,
  module_data,
  completed,
  last_updated_by
) VALUES (
  'b8888888-8888-8888-8888-888888888888'::uuid,
  'a7777777-7777-7777-7777-777777777777'::uuid,
  1,
  '{
    "periodo": "Março/2025",
    "atividades_realizadas": "- Introdução aos conceitos de comunicação organizacional com material adaptado\n- Exercícios práticos de identificação de canais de comunicação\n- Discussão em grupo sobre casos reais de comunicação empresarial",
    "recursos_utilizados": "Slides com fonte ampliada, vídeos com legenda, materiais impressos em fonte maior, tempo adicional para atividades",
    "observacoes": "Estudante demonstrou boa compreensão dos conceitos quando apresentados de forma visual e com tempo adequado para assimilação",
    "proximos_passos": "Continuar com metodologia adaptada, implementar mais atividades práticas, reforçar conceitos com exemplos do cotidiano"
  }'::jsonb,
  false,
  'd723b252-3ccb-4575-8599-5d92607fa811'::uuid
);