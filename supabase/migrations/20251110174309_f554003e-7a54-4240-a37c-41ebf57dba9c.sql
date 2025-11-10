-- Criar função para refresh automático da view materializada
CREATE OR REPLACE FUNCTION refresh_deadline_alerts_enriched()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW deadline_alerts_enriched;
  RETURN NULL;
END;
$$;

-- Criar trigger para refresh automático quando deadline_alerts mudar
DROP TRIGGER IF EXISTS trigger_refresh_deadline_alerts ON deadline_alerts;
CREATE TRIGGER trigger_refresh_deadline_alerts
AFTER INSERT OR UPDATE OR DELETE ON deadline_alerts
FOR EACH STATEMENT
EXECUTE FUNCTION refresh_deadline_alerts_enriched();

-- Corrigir a função RPC para aplicar filtros de segurança por usuário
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
    dae.responsavel_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
    OR dae.coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
    OR is_system_admin((auth.jwt() ->> 'email'))
  ORDER BY dae.prazo_vencimento ASC;
$$;

-- Fazer refresh imediato para corrigir dados atuais
REFRESH MATERIALIZED VIEW deadline_alerts_enriched;