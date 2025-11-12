-- Atualizar materialized view com solução híbrida para período
DROP MATERIALIZED VIEW IF EXISTS deadline_alerts_enriched CASCADE;

CREATE MATERIALIZED VIEW deadline_alerts_enriched AS
SELECT 
  da.*,
  
  -- Dados do estudante
  CASE 
    WHEN da.tipo = 'PEI' THEN u_pei.name
    WHEN da.tipo = 'PEA' THEN u_pea.name
    WHEN da.tipo = 'RAI' THEN u_rai.name
  END as estudante_nome,
  
  CASE 
    WHEN da.tipo = 'PEI' THEN u_pei.identifier
    WHEN da.tipo = 'PEA' THEN u_pea.identifier
    WHEN da.tipo = 'RAI' THEN u_rai.identifier
  END as estudante_identifier,
  
  -- Dados do curso
  CASE 
    WHEN da.tipo = 'PEI' THEN c_pei.name
    WHEN da.tipo = 'PEA' THEN c_pea.name
    WHEN da.tipo = 'RAI' THEN c_rai.name
  END as curso_nome,
  
  -- SOLUÇÃO HÍBRIDA: Período formatado ou semestre letivo
  CASE 
    WHEN da.tipo = 'PEI' THEN 
      CASE 
        WHEN cp_pei.period_number IS NOT NULL THEN 
          cp_pei.period_number || 'º ' || 
          CASE WHEN cp_pei.period_type = 'year' THEN 'Ano' ELSE 'Período' END
        ELSE pei.school_semester
      END
    WHEN da.tipo = 'PEA' THEN 
      CASE 
        WHEN cp_pea.period_number IS NOT NULL THEN 
          cp_pea.period_number || 'º ' || 
          CASE WHEN cp_pea.period_type = 'year' THEN 'Ano' ELSE 'Período' END
        ELSE pei_pea.school_semester
      END
    WHEN da.tipo = 'RAI' THEN 
      CASE 
        WHEN cp_rai.period_number IS NOT NULL THEN 
          cp_rai.period_number || 'º ' || 
          CASE WHEN cp_rai.period_type = 'year' THEN 'Ano' ELSE 'Período' END
        ELSE pei_rai.school_semester
      END
  END as periodo,
  
  -- Turno
  CASE 
    WHEN da.tipo = 'PEI' THEN pei.turno
    WHEN da.tipo = 'PEA' THEN pei_pea.turno
    WHEN da.tipo = 'RAI' THEN pei_rai.turno
  END as turno,
  
  -- Disciplina (apenas para PEA e RAI)
  CASE 
    WHEN da.tipo = 'PEA' THEN d_pea.name
    WHEN da.tipo = 'RAI' THEN d_rai.name
  END as disciplina_nome,
  
  -- Responsável
  CASE 
    WHEN da.tipo = 'PEI' THEN resp_pei.name
    WHEN da.tipo = 'PEA' THEN resp_pea.name
    WHEN da.tipo = 'RAI' THEN resp_rai.name
  END as responsavel_nome

FROM deadline_alerts da

-- Joins para PEI
LEFT JOIN peis pei ON da.tipo = 'PEI' AND da.registro_id = pei.id
LEFT JOIN paees pa_pei ON pei.paee_id = pa_pei.id
LEFT JOIN users u_pei ON pa_pei.student_id = u_pei.id
LEFT JOIN courses c_pei ON pei.course_id = c_pei.id
LEFT JOIN course_periods cp_pei ON pei.course_period_id = cp_pei.id
LEFT JOIN users resp_pei ON da.tipo = 'PEI' AND da.responsavel_id = resp_pei.id

-- Joins para PEA
LEFT JOIN peas pea ON da.tipo = 'PEA' AND da.registro_id = pea.id
LEFT JOIN pei_disciplines pd_pea ON pea.pei_discipline_id = pd_pea.id
LEFT JOIN disciplines d_pea ON pd_pea.discipline_id = d_pea.id
LEFT JOIN peis pei_pea ON pd_pea.pei_id = pei_pea.id
LEFT JOIN paees pa_pea ON pei_pea.paee_id = pa_pea.id
LEFT JOIN users u_pea ON pa_pea.student_id = u_pea.id
LEFT JOIN courses c_pea ON pei_pea.course_id = c_pea.id
LEFT JOIN course_periods cp_pea ON pei_pea.course_period_id = cp_pea.id
LEFT JOIN users resp_pea ON da.tipo = 'PEA' AND da.responsavel_id = resp_pea.id

-- Joins para RAI
LEFT JOIN rais rai ON da.tipo = 'RAI' AND da.registro_id = rai.id
LEFT JOIN peas pea_rai ON rai.pea_id = pea_rai.id
LEFT JOIN pei_disciplines pd_rai ON pea_rai.pei_discipline_id = pd_rai.id
LEFT JOIN disciplines d_rai ON pd_rai.discipline_id = d_rai.id
LEFT JOIN peis pei_rai ON pd_rai.pei_id = pei_rai.id
LEFT JOIN paees pa_rai ON pei_rai.paee_id = pa_rai.id
LEFT JOIN users u_rai ON pa_rai.student_id = u_rai.id
LEFT JOIN courses c_rai ON pei_rai.course_id = c_rai.id
LEFT JOIN course_periods cp_rai ON pei_rai.course_period_id = cp_rai.id
LEFT JOIN users resp_rai ON da.tipo = 'RAI' AND da.responsavel_id = resp_rai.id;

-- Recriar função RPC
CREATE OR REPLACE FUNCTION get_deadline_alerts_enriched()
RETURNS SETOF deadline_alerts_enriched
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT dae.* 
  FROM deadline_alerts_enriched dae
  WHERE 
    -- Filtrar por responsável OU coordenador OU admin
    dae.responsavel_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email') LIMIT 1)
    OR dae.coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email') LIMIT 1)
    OR is_system_admin((auth.jwt() ->> 'email'))
  ORDER BY dae.prazo_vencimento ASC;
$$;

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_responsavel 
  ON deadline_alerts_enriched(responsavel_id);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_coordenador 
  ON deadline_alerts_enriched(coordenador_id);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_prazo 
  ON deadline_alerts_enriched(prazo_vencimento);

-- Refresh inicial
REFRESH MATERIALIZED VIEW deadline_alerts_enriched;