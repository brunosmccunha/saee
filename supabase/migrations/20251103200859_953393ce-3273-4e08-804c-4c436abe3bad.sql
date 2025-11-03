-- Criar índices para otimizar queries de RAI
-- Índices nas foreign keys principais
CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON rais(pea_id);
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON peas(pei_discipline_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);
CREATE INDEX IF NOT EXISTS idx_peis_paee_id ON peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_paees_student_id ON paees(student_id);

-- Índice composto para rai_modules
CREATE INDEX IF NOT EXISTS idx_rai_modules_lookup ON rai_modules(rai_id, module_number);

-- Índices para melhorar performance de user_disciplines
CREATE INDEX IF NOT EXISTS idx_user_disciplines_user_id ON user_disciplines(user_id);
CREATE INDEX IF NOT EXISTS idx_user_disciplines_discipline_id ON user_disciplines(discipline_id);