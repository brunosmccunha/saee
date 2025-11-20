
-- ============================================
-- CORREÇÃO: Alertas de deadline para professores
-- ============================================

-- 1. Recriar RPC get_user_deadline_alerts para incluir professores que lecionam disciplinas do PEI
DROP FUNCTION IF EXISTS get_user_deadline_alerts();

CREATE OR REPLACE FUNCTION get_user_deadline_alerts()
RETURNS TABLE(
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  estudante_id uuid,
  estudante_nome text,
  estudante_identifier text,
  curso_id uuid,
  curso_nome text,
  coordenador_id uuid,
  responsavel_id uuid,
  responsavel_nome text,
  periodo integer,
  turno text,
  disciplina_nome text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  RETURN QUERY
  SELECT DISTINCT
    da.id,
    da.tipo,
    da.registro_id,
    da.prazo_vencimento,
    da.dias_ate_vencimento,
    da.status,
    
    -- Estudante ID
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT pa.student_id FROM peis p JOIN paees pa ON pa.id = p.paee_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT pa.student_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pa.student_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE r.id = da.registro_id)
    END as estudante_id,
    
    -- Estudante Nome
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u.name FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE r.id = da.registro_id)
    END as estudante_nome,
    
    -- Estudante Identifier
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u.identifier FROM peis p JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u.identifier FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u.identifier FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id JOIN users u ON u.id = pa.student_id WHERE r.id = da.registro_id)
    END as estudante_identifier,
    
    -- Curso ID
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT p.course_id FROM peis p WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT p.course_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT p.course_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id WHERE r.id = da.registro_id)
    END as curso_id,
    
    -- Curso Nome
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT c.name FROM peis p JOIN courses c ON c.id = p.course_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT c.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN courses c ON c.id = p.course_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT c.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN courses c ON c.id = p.course_id WHERE r.id = da.registro_id)
    END as curso_nome,
    
    da.coordenador_id,
    da.responsavel_id,
    
    -- Responsavel Nome
    (SELECT u.name FROM users u WHERE u.id = da.responsavel_id) as responsavel_nome,
    
    -- Período
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT cp.period_number FROM peis p JOIN course_periods cp ON cp.id = p.course_period_id WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT cp.period_number FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN course_periods cp ON cp.id = p.course_period_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT cp.period_number FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN course_periods cp ON cp.id = p.course_period_id WHERE r.id = da.registro_id)
    END as periodo,
    
    -- Turno
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT p.turno FROM peis p WHERE p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT p.turno FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT p.turno FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id WHERE r.id = da.registro_id)
    END as turno,
    
    -- Disciplina Nome
    CASE
      WHEN da.tipo = 'PEA' THEN (SELECT d.name FROM peas pea JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id JOIN disciplines d ON d.id = pd.discipline_id WHERE pea.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT d.name FROM rais rai JOIN peas pea ON pea.id = rai.pea_id JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id JOIN disciplines d ON d.id = pd.discipline_id WHERE rai.id = da.registro_id)
      ELSE NULL
    END as disciplina_nome
    
  FROM deadline_alerts da
  WHERE 
    da.status != 'concluido'
    AND (
      -- Responsável do alerta
      da.responsavel_id = v_user_id
      -- Coordenador do alerta
      OR da.coordenador_id = v_user_id
      -- Admin do sistema
      OR is_system_admin(v_user_id)
      -- Professor de PEA
      OR (da.tipo = 'PEA' AND EXISTS (
        SELECT 1 FROM peas pea 
        WHERE pea.id = da.registro_id AND pea.teacher_id = v_user_id
      ))
      -- Professor de RAI
      OR (da.tipo = 'RAI' AND EXISTS (
        SELECT 1 FROM rais rai 
        JOIN peas pea ON pea.id = rai.pea_id 
        WHERE rai.id = da.registro_id AND pea.teacher_id = v_user_id
      ))
      -- ✅ NOVO: Professor que leciona QUALQUER disciplina do PEI
      OR (da.tipo = 'PEI' AND EXISTS (
        SELECT 1 FROM pei_disciplines pd
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pd.pei_id = da.registro_id AND pea.teacher_id = v_user_id
      ))
    )
  ORDER BY da.dias_ate_vencimento ASC, da.prazo_vencimento ASC;
END;
$$;

COMMENT ON FUNCTION get_user_deadline_alerts() IS 
'Retorna alertas de deadline visíveis para o usuário: próprios alertas, de coordenação, de disciplinas que leciona, ou se é admin';
