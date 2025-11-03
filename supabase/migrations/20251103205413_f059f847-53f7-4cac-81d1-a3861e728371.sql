-- Índices compostos para otimizar JOINs das políticas RLS
CREATE INDEX IF NOT EXISTS idx_peas_pea_id_pei_discipline 
  ON peas(id, pei_discipline_id);

CREATE INDEX IF NOT EXISTS idx_pei_disciplines_composite 
  ON pei_disciplines(id, pei_id, discipline_id);

CREATE INDEX IF NOT EXISTS idx_peis_composite 
  ON peis(id, course_id, paee_id);

CREATE INDEX IF NOT EXISTS idx_paees_composite 
  ON paees(id, student_id, group_id);

CREATE INDEX IF NOT EXISTS idx_users_email_id 
  ON users(email, id);

CREATE INDEX IF NOT EXISTS idx_rais_pea_id 
  ON rais(id, pea_id);

CREATE INDEX IF NOT EXISTS idx_user_disciplines_lookup 
  ON user_disciplines(user_id, discipline_id, active);

CREATE INDEX IF NOT EXISTS idx_user_profiles_lookup 
  ON user_profiles(user_id, profile_id);

-- Índices para otimizar as queries de editing_data views
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id 
  ON peas(pei_discipline_id);

CREATE INDEX IF NOT EXISTS idx_rais_pea_id_only 
  ON rais(pea_id);