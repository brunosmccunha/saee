-- Adicionar índices de performance para otimizar JOINs mais usados
-- Isso vai melhorar significativamente a velocidade das queries

-- Índice para peas.pei_discipline_id (usado em JOINs frequentes)
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id 
ON peas(pei_discipline_id);

-- Índice para pei_disciplines.pei_id (usado em JOINs frequentes)
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id 
ON pei_disciplines(pei_id);

-- Índice para rais.pea_id (usado em JOINs frequentes)
CREATE INDEX IF NOT EXISTS idx_rais_pea_id 
ON rais(pea_id);

-- Índice para pei_disciplines.discipline_id (usado em JOINs com user_disciplines)
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_discipline_id 
ON pei_disciplines(discipline_id);

-- Índice para paees.student_id (usado em JOINs com users)
CREATE INDEX IF NOT EXISTS idx_paees_student_id 
ON paees(student_id);

-- Índice para peis.paee_id (usado em JOINs frequentes)
CREATE INDEX IF NOT EXISTS idx_peis_paee_id 
ON peis(paee_id);

-- Índice composto para rai_modules (otimizar busca por rai_id + module_number)
CREATE INDEX IF NOT EXISTS idx_rai_modules_rai_module 
ON rai_modules(rai_id, module_number);

-- Índice composto para pea_modules (otimizar busca por pea_id + module_number)
CREATE INDEX IF NOT EXISTS idx_pea_modules_pea_module 
ON pea_modules(pea_id, module_number);

COMMENT ON INDEX idx_peas_pei_discipline_id IS 'Otimiza JOINs entre peas e pei_disciplines';
COMMENT ON INDEX idx_pei_disciplines_pei_id IS 'Otimiza JOINs entre pei_disciplines e peis';
COMMENT ON INDEX idx_rais_pea_id IS 'Otimiza JOINs entre rais e peas';
COMMENT ON INDEX idx_rai_modules_rai_module IS 'Otimiza busca de módulos RAI específicos';
COMMENT ON INDEX idx_pea_modules_pea_module IS 'Otimiza busca de módulos PEA específicos';