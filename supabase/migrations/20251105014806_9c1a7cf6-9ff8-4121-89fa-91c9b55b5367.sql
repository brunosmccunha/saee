-- Etapa 1: Criar função RPC otimizada para listar RAIs para exportação
CREATE OR REPLACE FUNCTION get_all_rais_for_export()
RETURNS TABLE (
  rai_id uuid,
  rai_status text,
  pea_id uuid,
  discipline_name text,
  teacher_name text,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_name text
) 
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    r.id as rai_id,
    r.status as rai_status,
    r.pea_id,
    d.name as discipline_name,
    t.name as teacher_name,
    u.id as student_id,
    u.name as student_name,
    ub.identifier as student_identifier,
    c.name as course_name
  FROM rais r
  JOIN peas p ON p.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN users t ON t.id = p.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN user_bonds ub ON ub.user_id = u.id AND ub.type = 'Estudante' AND ub.active = true
  ORDER BY r.created_at DESC;
$$;

-- Etapa 2: Criar índices compostos para melhorar performance geral
CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON rais(pea_id);
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON peas(pei_discipline_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);
CREATE INDEX IF NOT EXISTS idx_peis_paee_id ON peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_user_bonds_user_type_active ON user_bonds(user_id, type, active) WHERE type = 'Estudante' AND active = true;