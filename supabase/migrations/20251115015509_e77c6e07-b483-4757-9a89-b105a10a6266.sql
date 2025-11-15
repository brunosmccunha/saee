-- Corrigir get_user_disciplines_optimized para suportar administradores de grupo
CREATE OR REPLACE FUNCTION get_user_disciplines_optimized(
  p_user_email TEXT,
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_page_size INT DEFAULT 25,
  p_page INT DEFAULT 1,
  p_sort_by TEXT DEFAULT 'name',
  p_sort_order TEXT DEFAULT 'asc'
)
RETURNS TABLE(
  id UUID,
  name TEXT,
  description TEXT,
  group_id UUID,
  active BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  total_count BIGINT
) AS $$
DECLARE
  v_user_id UUID;
  v_user_type TEXT;
  v_is_admin BOOLEAN := FALSE;
  v_is_coordinator BOOLEAN := FALSE;
  v_group_ids UUID[];
  v_discipline_ids UUID[];
BEGIN
  -- Buscar user_id e type
  SELECT u.id, u.type INTO v_user_id, v_user_type
  FROM users u
  WHERE u.email = p_user_email;
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  -- Verificar se é administrador (Administradores ou CLAI)
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id
    AND p.name IN ('Administradores', 'CLAI')
  ) INTO v_is_admin;
  
  -- Verificar se é coordenador
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id
    AND p.name = 'Coordenadores de Cursos'
  ) INTO v_is_coordinator;
  
  -- Se admin, pegar group_ids dos seus perfis
  IF v_is_admin THEN
    SELECT ARRAY_AGG(DISTINCT p.group_id)
    INTO v_group_ids
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id
    AND p.name IN ('Administradores', 'CLAI');
  -- Se coordenador, pegar group_ids dos cursos que coordena
  ELSIF v_is_coordinator THEN
    SELECT ARRAY_AGG(DISTINCT c.group_id)
    INTO v_group_ids
    FROM courses c
    WHERE c.coordenador_id = v_user_id AND c.active = true;
  END IF;
  
  -- Se docente (mas não admin/coordenador), pegar discipline_ids atribuídas
  IF v_user_type = 'Docente' AND NOT v_is_admin AND NOT v_is_coordinator THEN
    SELECT ARRAY_AGG(ud.discipline_id)
    INTO v_discipline_ids
    FROM user_disciplines ud
    WHERE ud.user_id = v_user_id AND ud.active = true;
    
    IF v_discipline_ids IS NULL OR array_length(v_discipline_ids, 1) IS NULL THEN
      RETURN;
    END IF;
  END IF;
  
  -- Query principal com filtros ajustados
  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT 
      d.id,
      d.name,
      d.description,
      d.group_id,
      d.active,
      d.created_at,
      d.updated_at,
      COUNT(*) OVER() AS total_count
    FROM disciplines d
    WHERE 
      -- Filtro por admin ou coordenador (baseado em group_id)
      ((v_is_admin OR v_is_coordinator) AND d.group_id = ANY(v_group_ids))
      -- Filtro por docente (baseado em discipline_ids)
      OR (v_user_type = 'Docente' AND NOT v_is_admin AND NOT v_is_coordinator AND d.id = ANY(v_discipline_ids))
      -- Filtro de busca
      AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
      -- Filtro de status
      AND (p_status IS NULL OR 
           (p_status = 'active' AND d.active = true) OR
           (p_status = 'inactive' AND d.active = false))
    ORDER BY
      CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN d.name END ASC,
      CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN d.name END DESC,
      CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN d.created_at END ASC,
      CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN d.created_at END DESC
    LIMIT p_page_size
    OFFSET (p_page - 1) * p_page_size
  )
  SELECT * FROM filtered_disciplines;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;