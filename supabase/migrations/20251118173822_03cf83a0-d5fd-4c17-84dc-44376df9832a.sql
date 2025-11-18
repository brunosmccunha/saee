-- Corrigir get_user_disciplines_optimized: remover condição genérica de grupo
-- e adicionar verificação específica para coordenadores

CREATE OR REPLACE FUNCTION public.get_user_disciplines_optimized(
  p_user_id uuid,
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 10,
  p_search text DEFAULT NULL::text,
  p_status text DEFAULT NULL::text,
  p_sort_by text DEFAULT 'name'::text,
  p_sort_order text DEFAULT 'asc'::text
)
RETURNS TABLE(
  id uuid,
  name text,
  description text,
  active boolean,
  group_id uuid,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_type text;
  v_user_group_id uuid;
  v_offset integer;
  v_total_count bigint;
BEGIN
  -- Get user type and group
  SELECT u.type, ur.group_id INTO v_user_type, v_user_group_id
  FROM users u
  LEFT JOIN user_roles ur ON ur.user_id = u.id AND ur.role = 'admin'
  WHERE u.id = p_user_id;

  -- Calculate offset
  v_offset := (p_page - 1) * p_page_size;

  -- Get total count first
  SELECT COUNT(DISTINCT d.id) INTO v_total_count
  FROM disciplines d
  WHERE 
    -- Admins can see all disciplines in their group or all if no group
    (v_user_type = 'admin' AND (v_user_group_id IS NULL OR d.group_id = v_user_group_id))
    -- Teachers can see their assigned disciplines
    OR EXISTS (
      SELECT 1 FROM user_disciplines ud 
      WHERE ud.user_id = p_user_id 
      AND ud.discipline_id = d.id
    )
    -- Coordinators can see disciplines from courses they coordinate
    OR EXISTS (
      SELECT 1 FROM course_disciplines cd
      JOIN course_periods cp ON cp.id = cd.course_period_id
      JOIN courses c ON c.id = cp.course_id
      WHERE cd.discipline_id = d.id 
      AND c.coordenador_id = p_user_id
    )
  AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
  AND (p_status IS NULL OR 
       (p_status = 'active' AND d.active = true) OR 
       (p_status = 'inactive' AND d.active = false));

  -- Return paginated results
  RETURN QUERY
  SELECT DISTINCT
    d.id,
    d.name,
    d.description,
    d.active,
    d.group_id,
    d.created_at,
    d.updated_at,
    v_total_count as total_count
  FROM disciplines d
  WHERE 
    -- Admins can see all disciplines in their group or all if no group
    (v_user_type = 'admin' AND (v_user_group_id IS NULL OR d.group_id = v_user_group_id))
    -- Teachers can see their assigned disciplines
    OR EXISTS (
      SELECT 1 FROM user_disciplines ud 
      WHERE ud.user_id = p_user_id 
      AND ud.discipline_id = d.id
    )
    -- Coordinators can see disciplines from courses they coordinate
    OR EXISTS (
      SELECT 1 FROM course_disciplines cd
      JOIN course_periods cp ON cp.id = cd.course_period_id
      JOIN courses c ON c.id = cp.course_id
      WHERE cd.discipline_id = d.id 
      AND c.coordenador_id = p_user_id
    )
  AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
  AND (p_status IS NULL OR 
       (p_status = 'active' AND d.active = true) OR 
       (p_status = 'inactive' AND d.active = false))
  ORDER BY 
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN d.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN d.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN d.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN d.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$function$;