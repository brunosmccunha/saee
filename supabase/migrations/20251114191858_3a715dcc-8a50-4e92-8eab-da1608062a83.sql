-- =============================================
-- CORREÇÃO DE PERMISSÕES E FUNÇÕES RLS
-- =============================================

-- 1. Adicionar política RLS para permitir usuários autenticados lerem seus próprios dados
DROP POLICY IF EXISTS "users_read_own_data" ON users;
CREATE POLICY "users_read_own_data" ON users
FOR SELECT USING (
  auth.uid() = id OR 
  is_system_admin(get_current_user_email())
);

-- 2. Dropar função antiga e criar nova versão
DROP FUNCTION IF EXISTS get_coordinator_disciplines(uuid, text, text, integer, integer, text, text);

CREATE OR REPLACE FUNCTION get_coordinator_disciplines(
  p_coordinator_id uuid,
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25,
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
  v_total bigint;
BEGIN
  -- Calcular offset
  v_offset := (p_page - 1) * p_page_size;
  
  -- Obter total count primeiro
  SELECT COUNT(DISTINCT d.id) INTO v_total
  FROM disciplines d
  INNER JOIN course_disciplines cd ON cd.discipline_id = d.id
  INNER JOIN course_periods cp ON cp.id = cd.course_period_id
  INNER JOIN courses c ON c.id = cp.course_id
  WHERE c.coordenador_id = p_coordinator_id
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    AND (
      p_status IS NULL 
      OR (p_status = 'active' AND d.active = true)
      OR (p_status = 'inactive' AND d.active = false)
    );
  
  -- Retornar resultados paginados
  RETURN QUERY
  SELECT DISTINCT
    d.id,
    d.name,
    d.description,
    d.group_id,
    d.active,
    d.created_at,
    d.updated_at,
    v_total as total_count
  FROM disciplines d
  INNER JOIN course_disciplines cd ON cd.discipline_id = d.id
  INNER JOIN course_periods cp ON cp.id = cd.course_period_id
  INNER JOIN courses c ON c.id = cp.course_id
  WHERE c.coordenador_id = p_coordinator_id
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    AND (
      p_status IS NULL 
      OR (p_status = 'active' AND d.active = true)
      OR (p_status = 'inactive' AND d.active = false)
    )
  ORDER BY 
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN d.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN d.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN d.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN d.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$$;

COMMENT ON FUNCTION get_coordinator_disciplines IS 
'Retorna disciplinas vinculadas aos cursos de um coordenador específico com paginação e filtros';
