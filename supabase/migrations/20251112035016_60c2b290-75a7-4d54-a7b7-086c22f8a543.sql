-- Adicionar campos de período e turno à view materializada deadline_alerts_enriched

DROP MATERIALIZED VIEW IF EXISTS deadline_alerts_enriched CASCADE;

CREATE MATERIALIZED VIEW deadline_alerts_enriched AS
SELECT 
  da.id,
  da.tipo,
  da.registro_id,
  da.prazo_vencimento,
  da.dias_ate_vencimento,
  da.status,
  da.criado_em,
  da.atualizado_em,
  da.responsavel_id,
  da.coordenador_id,
  
  -- Informações do estudante (via PEI -> PAEE)
  CASE 
    WHEN da.tipo = 'PEI' THEN (
      SELECT u.name 
      FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'PEA' THEN (
      SELECT u.name
      FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE pea.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'RAI' THEN (
      SELECT u.name
      FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE r.id = da.registro_id
      LIMIT 1
    )
  END as estudante_nome,
  
  CASE 
    WHEN da.tipo = 'PEI' THEN (
      SELECT u.identifier
      FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'PEA' THEN (
      SELECT u.identifier
      FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE pea.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'RAI' THEN (
      SELECT u.identifier
      FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE r.id = da.registro_id
      LIMIT 1
    )
  END as estudante_identifier,
  
  -- Informações do curso
  CASE 
    WHEN da.tipo = 'PEI' THEN (
      SELECT c.name 
      FROM peis p
      JOIN courses c ON c.id = p.course_id
      WHERE p.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'PEA' THEN (
      SELECT c.name
      FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN courses c ON c.id = p.course_id
      WHERE pea.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'RAI' THEN (
      SELECT c.name
      FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN courses c ON c.id = p.course_id
      WHERE r.id = da.registro_id
      LIMIT 1
    )
  END as curso_nome,
  
  -- 🆕 NOVO: Informações do período
  CASE 
    WHEN da.tipo = 'PEI' THEN (
      SELECT 
        CASE 
          WHEN cp.period_type = 'year' THEN cp.period_number::text || 'º Ano'
          WHEN cp.period_type = 'semester' THEN cp.period_number::text || 'º Semestre'
          ELSE cp.period_number::text || 'º Período'
        END
      FROM peis p
      JOIN course_periods cp ON cp.id = p.course_period_id
      WHERE p.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'PEA' THEN (
      SELECT 
        CASE 
          WHEN cp.period_type = 'year' THEN cp.period_number::text || 'º Ano'
          WHEN cp.period_type = 'semester' THEN cp.period_number::text || 'º Semestre'
          ELSE cp.period_number::text || 'º Período'
        END
      FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN course_periods cp ON cp.id = p.course_period_id
      WHERE pea.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'RAI' THEN (
      SELECT 
        CASE 
          WHEN cp.period_type = 'year' THEN cp.period_number::text || 'º Ano'
          WHEN cp.period_type = 'semester' THEN cp.period_number::text || 'º Semestre'
          ELSE cp.period_number::text || 'º Período'
        END
      FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      JOIN course_periods cp ON cp.id = p.course_period_id
      WHERE r.id = da.registro_id
      LIMIT 1
    )
  END as periodo,
  
  -- 🆕 NOVO: Informações do turno
  CASE 
    WHEN da.tipo = 'PEI' THEN (
      SELECT p.turno
      FROM peis p
      WHERE p.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'PEA' THEN (
      SELECT p.turno
      FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      WHERE pea.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'RAI' THEN (
      SELECT p.turno
      FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis p ON p.id = pd.pei_id
      WHERE r.id = da.registro_id
      LIMIT 1
    )
  END as turno,
  
  -- Informações da disciplina
  CASE 
    WHEN da.tipo = 'PEA' THEN (
      SELECT d.name
      FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN disciplines d ON d.id = pd.discipline_id
      WHERE pea.id = da.registro_id
      LIMIT 1
    )
    WHEN da.tipo = 'RAI' THEN (
      SELECT d.name
      FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN disciplines d ON d.id = pd.discipline_id
      WHERE r.id = da.registro_id
      LIMIT 1
    )
  END as disciplina_nome,
  
  -- Nome do responsável
  resp.name as responsavel_nome,
  coord.name as coordenador_nome
  
FROM deadline_alerts da
LEFT JOIN users resp ON resp.id = da.responsavel_id
LEFT JOIN users coord ON coord.id = da.coordenador_id
WHERE da.status IN ('pendente', 'alertado', 'vencido');

-- Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_status ON deadline_alerts_enriched(status);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_prazo ON deadline_alerts_enriched(prazo_vencimento);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_responsavel ON deadline_alerts_enriched(responsavel_id);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_enriched_coordenador ON deadline_alerts_enriched(coordenador_id);

-- Refresh inicial da view
REFRESH MATERIALIZED VIEW deadline_alerts_enriched;

-- Recriar a função RPC (foi dropada em CASCADE)
CREATE OR REPLACE FUNCTION get_deadline_alerts_enriched()
RETURNS SETOF deadline_alerts_enriched
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT dae.* 
  FROM deadline_alerts_enriched dae
  WHERE 
    -- Filtrar por responsável OU coordenador OU admin
    dae.responsavel_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email') LIMIT 1)
    OR dae.coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email') LIMIT 1)
    OR is_system_admin((auth.jwt() ->> 'email'))
  ORDER BY dae.prazo_vencimento ASC;
$function$;