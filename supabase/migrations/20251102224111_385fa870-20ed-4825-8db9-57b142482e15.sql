-- Criar indexes para otimização de performance

-- Indexes para deadline_alerts
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_status_prazo 
ON deadline_alerts(status, prazo_vencimento);

CREATE INDEX IF NOT EXISTS idx_deadline_alerts_tipo 
ON deadline_alerts(tipo);

CREATE INDEX IF NOT EXISTS idx_deadline_alerts_registro_id 
ON deadline_alerts(registro_id);

CREATE INDEX IF NOT EXISTS idx_deadline_alerts_responsavel 
ON deadline_alerts(responsavel_id);

-- Indexes para peis
CREATE INDEX IF NOT EXISTS idx_peis_paee_id 
ON peis(paee_id);

CREATE INDEX IF NOT EXISTS idx_peis_course_period 
ON peis(course_period_id);

-- Indexes para peas
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline 
ON peas(pei_discipline_id);

CREATE INDEX IF NOT EXISTS idx_peas_teacher 
ON peas(teacher_id);

-- Indexes para rais
CREATE INDEX IF NOT EXISTS idx_rais_pea_id 
ON rais(pea_id);

-- Indexes para course_disciplines
CREATE INDEX IF NOT EXISTS idx_course_disciplines_discipline 
ON course_disciplines(discipline_id);

CREATE INDEX IF NOT EXISTS idx_course_disciplines_period 
ON course_disciplines(course_period_id);

-- Indexes para user_bonds
CREATE INDEX IF NOT EXISTS idx_user_bonds_user_active_type 
ON user_bonds(user_id, active, type);

CREATE INDEX IF NOT EXISTS idx_user_bonds_user_active 
ON user_bonds(user_id, active);

-- Indexes para pei_disciplines
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id 
ON pei_disciplines(pei_id);

CREATE INDEX IF NOT EXISTS idx_pei_disciplines_discipline_id 
ON pei_disciplines(discipline_id);