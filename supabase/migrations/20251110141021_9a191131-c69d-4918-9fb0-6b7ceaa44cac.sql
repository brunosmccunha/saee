-- Prevenir duplicação de PAEEs ativos
CREATE UNIQUE INDEX IF NOT EXISTS idx_paees_one_active_per_student 
ON paees(student_id) 
WHERE status = 'Ativo';