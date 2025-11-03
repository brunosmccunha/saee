-- ========================================
-- CORREÇÃO 1: Índice para module_edit_history
-- ========================================
CREATE INDEX IF NOT EXISTS idx_module_edit_history_lookup 
  ON module_edit_history(module_type, module_id, edited_at DESC);

-- ========================================
-- CORREÇÃO 2: VIEW Materializada para RAI
-- ========================================
CREATE MATERIALIZED VIEW IF NOT EXISTS rai_full_data AS
SELECT 
  r.id as rai_id,
  r.pea_id,
  r.status as rai_status,
  r.prazo_conclusao,
  r.created_at as rai_created_at,
  
  pea.id as pea_id_full,
  pea.teacher_id,
  
  pd.id as pei_discipline_id,
  pd.discipline_id,
  
  d.name as discipline_name,
  
  pei.id as pei_id,
  pei.school_year,
  pei.school_semester,
  pei.turno,
  pei.course_id,
  pei.course_period_id,
  pei.paee_id,
  
  c.name as course_name,
  
  cp.period_number,
  cp.period_type,
  
  pa.student_id,
  
  u.name as student_name,
  u.identifier as student_identifier,
  
  t.name as teacher_name,
  t.email as teacher_email
  
FROM rais r
JOIN peas pea ON pea.id = r.pea_id
JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
JOIN disciplines d ON d.id = pd.discipline_id
JOIN peis pei ON pei.id = pd.pei_id
LEFT JOIN courses c ON c.id = pei.course_id
LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
JOIN paees pa ON pa.id = pei.paee_id
JOIN users u ON u.id = pa.student_id
JOIN users t ON t.id = pea.teacher_id;

-- Índice único para lookup rápido
CREATE UNIQUE INDEX IF NOT EXISTS idx_rai_full_data_rai_id ON rai_full_data(rai_id);

-- RLS Policy para a VIEW
ALTER MATERIALIZED VIEW rai_full_data OWNER TO postgres;

-- Função para refresh manual (pode ser chamada periodicamente)
CREATE OR REPLACE FUNCTION refresh_rai_full_data()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY rai_full_data;
END;
$$;

-- Comentário explicativo
COMMENT ON MATERIALIZED VIEW rai_full_data IS 'VIEW otimizada com todos os dados necessários para RAI. Refresh manual via refresh_rai_full_data() ou automático via trigger.';
COMMENT ON FUNCTION refresh_rai_full_data() IS 'Atualiza a VIEW materializada rai_full_data. Chamar após mudanças em rais, peas, peis, paees, etc.';