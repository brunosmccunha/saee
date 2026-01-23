-- ============================================
-- Corrigir cálculo de dias_ate_vencimento em tempo real
-- E filtrar documentos já concluídos/arquivados
-- ============================================

-- Primeiro dropar a função existente (necessário porque o tipo de retorno pode diferir)
DROP FUNCTION IF EXISTS get_user_deadline_alerts();

-- Recriar a função com cálculo em tempo real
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
    -- ✅ CORREÇÃO: Calcular dias em tempo real em vez de usar valor estático
    (da.prazo_vencimento - CURRENT_DATE)::integer as dias_ate_vencimento,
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
    
    -- Disciplina Nome (apenas para PEA e RAI)
    CASE 
      WHEN da.tipo = 'PEA' THEN (SELECT d.name FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN disciplines d ON d.id = pd.discipline_id WHERE pe.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT d.name FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN disciplines d ON d.id = pd.discipline_id WHERE r.id = da.registro_id)
      ELSE NULL
    END as disciplina_nome
    
  FROM deadline_alerts da
  WHERE 
    da.status = 'pendente'
    -- ✅ NOVO: Filtrar apenas documentos que NÃO estão concluídos/arquivados
    AND (
      -- PEI não concluído/arquivado
      (da.tipo = 'PEI' AND EXISTS (
        SELECT 1 FROM peis WHERE id = da.registro_id 
        AND status NOT IN ('Concluído', 'concluído', 'Arquivado', 'arquivado')
      ))
      OR
      -- PEA não concluído/arquivado
      (da.tipo = 'PEA' AND EXISTS (
        SELECT 1 FROM peas WHERE id = da.registro_id 
        AND status NOT IN ('Concluído', 'concluído', 'Arquivado', 'arquivado')
      ))
      OR
      -- RAI pendente (não concluído)
      (da.tipo = 'RAI' AND EXISTS (
        SELECT 1 FROM rais WHERE id = da.registro_id 
        AND status NOT IN ('Concluído', 'concluído', 'Arquivado', 'arquivado')
      ))
    )
    -- Permissões: usuário pode ver se é admin, coordenador, responsável ou professor
    AND (
      -- Admin geral vê tudo
      is_administracao_geral_admin(v_user_id)
      OR
      -- É o coordenador do alerta
      da.coordenador_id = v_user_id
      OR
      -- É o responsável (professor) do alerta
      da.responsavel_id = v_user_id
      OR
      -- É admin/CLAI do grupo do documento
      EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = v_user_id
        AND p.name IN ('Administradores', 'CLAI')
        AND (
          (da.tipo = 'PEI' AND p.group_id = (SELECT pa.group_id FROM peis pei JOIN paees pa ON pa.id = pei.paee_id WHERE pei.id = da.registro_id))
          OR
          (da.tipo = 'PEA' AND p.group_id = (SELECT pa.group_id FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis pei ON pei.id = pd.pei_id JOIN paees pa ON pa.id = pei.paee_id WHERE pe.id = da.registro_id))
          OR
          (da.tipo = 'RAI' AND p.group_id = (SELECT pa.group_id FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis pei ON pei.id = pd.pei_id JOIN paees pa ON pa.id = pei.paee_id WHERE r.id = da.registro_id))
        )
      )
      OR
      -- É o professor do PEA/RAI
      (da.tipo = 'PEA' AND EXISTS (
        SELECT 1 FROM peas WHERE id = da.registro_id AND teacher_id = v_user_id
      ))
      OR
      (da.tipo = 'RAI' AND EXISTS (
        SELECT 1 FROM rais r JOIN peas pe ON pe.id = r.pea_id WHERE r.id = da.registro_id AND pe.teacher_id = v_user_id
      ))
    )
  ORDER BY (da.prazo_vencimento - CURRENT_DATE) ASC;
END;
$$;

-- Comentário explicativo
COMMENT ON FUNCTION get_user_deadline_alerts IS 'Retorna alertas de prazos com cálculo de dias em tempo real (prazo_vencimento - CURRENT_DATE) e filtra documentos já concluídos';