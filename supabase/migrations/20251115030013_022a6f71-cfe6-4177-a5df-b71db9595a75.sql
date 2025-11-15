-- ========================================
-- CORREÇÃO: get_user_disciplines_optimized - Verificar TODOS os perfis do usuário
-- ========================================

-- BUG: A função estava pegando apenas 1 perfil aleatório com LIMIT 1
-- CORREÇÃO: Verificar se o usuário tem perfil de Administrador em QUALQUER grupo

CREATE OR REPLACE FUNCTION public.get_user_disciplines_optimized(
  p_user_email TEXT,
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_sort_by TEXT DEFAULT 'name',
  p_sort_order TEXT DEFAULT 'asc',
  p_page INTEGER DEFAULT 1,
  p_page_size INTEGER DEFAULT 10
)
RETURNS TABLE (
  id UUID,
  name TEXT,
  description TEXT,
  group_id UUID,
  active BOOLEAN,
  created_at TIMESTAMPTZ,
  updated_at TIMESTAMPTZ,
  total_count BIGINT
) 
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
  v_user_group_id UUID;
  v_is_system_admin BOOLEAN := FALSE;
  v_is_group_admin BOOLEAN := FALSE;
  v_is_clai BOOLEAN := FALSE;
  v_group_name TEXT;
BEGIN
  -- 1. Obter user_id do email
  SELECT u.id INTO v_user_id
  FROM users u
  WHERE u.email = p_user_email;

  IF v_user_id IS NULL THEN
    RETURN;
  END IF;

  -- 2. Verificar se é System Admin (Administração Geral)
  v_is_system_admin := is_system_admin(p_user_email);
  
  IF v_is_system_admin THEN
    RETURN QUERY
    WITH all_disciplines AS (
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
      WHERE (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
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
    SELECT * FROM all_disciplines;
    RETURN;
  END IF;

  -- 3. Verificar se é Administrador ou CLAI em QUALQUER perfil (não apenas o primeiro)
  SELECT 
    MAX(CASE WHEN p.name = 'Administradores' THEN 1 ELSE 0 END)::BOOLEAN,
    MAX(CASE WHEN p.name = 'CLAI' THEN 1 ELSE 0 END)::BOOLEAN,
    MAX(g.id)  -- Pega o group_id de um dos perfis
  INTO 
    v_is_group_admin,
    v_is_clai,
    v_user_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  LEFT JOIN groups g ON g.id = p.group_id
  WHERE up.user_id = v_user_id;

  -- 4. Obter nome do grupo
  SELECT g.name INTO v_group_name
  FROM groups g
  WHERE g.id = v_user_group_id;

  -- 5. Se é Administrador do grupo, ver TODAS as disciplinas do grupo
  IF v_is_group_admin THEN
    RETURN QUERY
    WITH group_disciplines AS (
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
      WHERE d.group_id = v_user_group_id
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
      OFFSET (p_page - 1) * p_page_size
    )
    SELECT * FROM group_disciplines;
    RETURN;
  END IF;

  -- 6. Se é CLAI, ver TODAS as disciplinas do grupo
  IF v_is_clai THEN
    RETURN QUERY
    WITH group_disciplines AS (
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
      WHERE d.group_id = v_user_group_id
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
      OFFSET (p_page - 1) * p_page_size
    )
    SELECT * FROM group_disciplines;
    RETURN;
  END IF;

  -- 7. Caso contrário: usuário vê apenas disciplinas atribuídas a ele
  RETURN QUERY
  WITH user_assigned_disciplines AS (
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
    INNER JOIN user_disciplines ud ON ud.discipline_id = d.id
    WHERE ud.user_id = v_user_id
      AND ud.active = true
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
    OFFSET (p_page - 1) * p_page_size
  )
  SELECT * FROM user_assigned_disciplines;
END;
$$ LANGUAGE plpgsql;