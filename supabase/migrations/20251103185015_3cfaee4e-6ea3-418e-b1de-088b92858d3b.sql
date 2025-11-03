-- Corrigir warning de Materialized View acessível via API
-- Revogar acesso público à view materializada
REVOKE ALL ON deadline_alerts_enriched FROM anon, authenticated;

-- Conceder acesso apenas via função RPC segura
CREATE OR REPLACE FUNCTION get_deadline_alerts_enriched()
RETURNS SETOF deadline_alerts_enriched
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM deadline_alerts_enriched
  ORDER BY prazo_vencimento ASC;
$$;

-- Permitir que usuários autenticados chamem a função
GRANT EXECUTE ON FUNCTION get_deadline_alerts_enriched() TO authenticated;