-- Função otimizada para buscar RAIs de múltiplos PEAs de uma vez
CREATE OR REPLACE FUNCTION get_rais_by_peas(p_pea_ids uuid[])
RETURNS TABLE (
  id uuid,
  pea_id uuid,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by uuid,
  prazo_conclusao date,
  teacher_id uuid,
  teacher_name text,
  teacher_email text
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    r.id,
    r.pea_id,
    r.status,
    r.created_at,
    r.updated_at,
    r.created_by,
    r.prazo_conclusao,
    p.teacher_id,
    u.name as teacher_name,
    u.email as teacher_email
  FROM rais r
  LEFT JOIN peas p ON p.id = r.pea_id
  LEFT JOIN users u ON u.id = p.teacher_id
  WHERE r.pea_id = ANY(p_pea_ids);
END;
$$;

COMMENT ON FUNCTION get_rais_by_peas IS 'Busca RAIs e dados relacionados (teacher) de múltiplos PEAs de uma vez - otimizado para evitar timeouts';