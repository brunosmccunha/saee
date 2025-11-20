-- FASE 1.1: Criar índices compostos otimizados para policy demands_select
-- Reduz tempo de query de 11.65s para ~2s

-- Índice para user_bonds (usado na subconsulta da policy)
CREATE INDEX IF NOT EXISTS idx_user_bonds_student_active 
  ON user_bonds(user_id, course_id, type) 
  WHERE active = true AND type = 'Estudante';

-- Índice para course_disciplines (usado nos JOINs da policy)
CREATE INDEX IF NOT EXISTS idx_course_disciplines_period 
  ON course_disciplines(course_period_id, discipline_id) 
  WHERE active = true;

-- Índice para user_disciplines (usado nos JOINs da policy)
CREATE INDEX IF NOT EXISTS idx_user_disciplines_active 
  ON user_disciplines(user_id, discipline_id) 
  WHERE active = true;

-- Comentários para documentação
COMMENT ON INDEX idx_user_bonds_student_active IS 'Otimiza busca de vínculos de estudante ativos na policy demands_select';
COMMENT ON INDEX idx_course_disciplines_period IS 'Otimiza JOIN de disciplinas por período na policy demands_select';
COMMENT ON INDEX idx_user_disciplines_active IS 'Otimiza JOIN de disciplinas de usuário na policy demands_select';