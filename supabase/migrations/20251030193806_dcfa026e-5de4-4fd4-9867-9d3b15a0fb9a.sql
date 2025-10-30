-- Adicionar índices para otimizar queries de hierarquia de cursos

-- Índice composto para buscar períodos de um curso filtrados por status
CREATE INDEX IF NOT EXISTS idx_course_periods_course_active 
  ON course_periods(course_id, active);

-- Índice para buscar disciplinas de um período
CREATE INDEX IF NOT EXISTS idx_course_disciplines_period 
  ON course_disciplines(course_period_id);

-- Índice composto para buscar docentes de uma disciplina filtrados por status
CREATE INDEX IF NOT EXISTS idx_user_disciplines_discipline_active 
  ON user_disciplines(discipline_id, active);

-- Índice para melhorar join entre disciplinas e grupos
CREATE INDEX IF NOT EXISTS idx_disciplines_group 
  ON disciplines(group_id) WHERE active = true;