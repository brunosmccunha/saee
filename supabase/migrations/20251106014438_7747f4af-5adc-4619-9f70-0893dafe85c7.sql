-- Criar função RPC otimizada para estatísticas de RAIs (apenas status)
CREATE OR REPLACE FUNCTION get_rais_stats()
RETURNS TABLE (
  status text
) 
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT r.status
  FROM rais r;
$$;