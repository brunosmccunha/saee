-- FASE 1.1: Função RPC para buscar permissões do usuário (unifica 3 queries em 1)
CREATE OR REPLACE FUNCTION get_user_permissions(_user_email text)
RETURNS TABLE (permission text) AS $$
  SELECT DISTINCT p.permission::text
  FROM users u
  JOIN user_profiles up ON up.user_id = u.id
  JOIN permissions p ON p.profile_id = up.profile_id
  WHERE u.email = _user_email
$$ LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public;

-- FASE 1.2: View materializada para alertas de prazo (elimina 10-15 queries por carregamento)
CREATE MATERIALIZED VIEW IF NOT EXISTS deadline_alerts_enriched AS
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