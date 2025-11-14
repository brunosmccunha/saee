-- PARTE 1: Corrigir Materialized View e criar VIEW com controle de acesso
GRANT SELECT ON public.deadline_alerts_enriched TO authenticated;

DROP VIEW IF EXISTS public.deadline_alerts_view CASCADE;

-- Criar VIEW que filtra dados baseado no usuário autenticado
CREATE VIEW public.deadline_alerts_view AS
SELECT * 
FROM public.deadline_alerts_enriched
WHERE 
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR responsavel_id = auth.uid()
  OR coordenador_id = auth.uid();

ALTER VIEW public.deadline_alerts_view OWNER TO postgres;

GRANT SELECT ON public.deadline_alerts_view TO authenticated;

-- PARTE 2: Criar RPC otimizada para disciplinas de coordenador
CREATE OR REPLACE FUNCTION get_coordinator_disciplines(
  p_coordinator_id uuid,
  p_search text DEFAULT NULL,
  p_active_only boolean DEFAULT NULL,
  p_page_size integer DEFAULT 25,
  p_page integer DEFAULT 1,
  p_sort_by text DEFAULT 'name',
  p_sort_order text DEFAULT 'asc'
)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  group_id uuid,
  active boolean,
  created_at timestamptz,
  updated_at timestamptz,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_offset integer;
BEGIN
  v_offset := (p_page - 1) * p_page_size;
  
  RETURN QUERY
  WITH coordinator_disciplines AS (
    SELECT DISTINCT d.id
    FROM disciplines d
    JOIN course_disciplines cd ON cd.discipline_id = d.id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE c.coordenador_id = p_coordinator_id
      AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
      AND (p_active_only IS NULL OR d.active = p_active_only)
  ),
  total AS (
    SELECT COUNT(*) as cnt FROM coordinator_disciplines
  )
  SELECT 
    d.id,
    d.name,
    d.description,
    d.group_id,
    d.active,
    d.created_at,
    d.updated_at,
    t.cnt
  FROM disciplines d
  JOIN coordinator_disciplines cd_ids ON cd_ids.id = d.id
  CROSS JOIN total t
  ORDER BY 
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN d.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN d.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN d.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN d.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$$;