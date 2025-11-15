-- ========================================
-- CORREÇÃO: get_user_disciplines_optimized
-- Permitir que Administração Geral veja TODAS as disciplinas
-- ========================================

CREATE OR REPLACE FUNCTION public.get_user_disciplines_optimized(
  p_user_id uuid,
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 10,
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_sort_by text DEFAULT 'name',
  p_sort_order text DEFAULT 'asc'
)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  group_id uuid,
  active boolean,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_system_admin boolean;
  v_is_group_admin boolean;
  v_is_clai boolean;
  v_is_admin_geral boolean;  -- NOVA VARIÁVEL
  v_user_group_id uuid;
  v_user_id uuid;
  v_offset integer;
BEGIN
  v_user_id := p_user_id;
  v_offset := (p_page - 1) * p_page_size;

  -- Verificar permissões do usuário
  SELECT 
    is_system_admin(get_user_email(v_user_id)),
    MAX(CASE WHEN p.name = 'Administradores' THEN 1 ELSE 0 END)::BOOLEAN,
    MAX(CASE WHEN p.name = 'CLAI' THEN 1 ELSE 0 END)::BOOLEAN,
    MAX(CASE WHEN g.name = 'Administração Geral' AND p.name = 'Administradores' THEN 1 ELSE 0 END)::BOOLEAN,  -- NOVA VERIFICAÇÃO
    MAX(CASE WHEN p.name IN ('Administradores', 'CLAI') THEN g.id::text ELSE NULL END)::uuid
  INTO 
    v_is_system_admin,
    v_is_group_admin,
    v_is_clai,
    v_is_admin_geral,  -- NOVA VARIÁVEL
    v_user_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  LEFT JOIN groups g ON g.id = p.group_id
  WHERE up.user_id = v_user_id;

  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT DISTINCT d.*
    FROM disciplines d
    WHERE
      (
        v_is_system_admin = true OR
        v_is_admin_geral = true OR  -- ✨ ADMINISTRAÇÃO GERAL VÊ TUDO
        v_is_clai = true OR
        (v_is_group_admin = true AND d.group_id = v_user_group_id) OR
        EXISTS (
          SELECT 1 FROM user_disciplines ud
          WHERE ud.user_id = v_user_id 
            AND ud.discipline_id = d.id 
            AND ud.active = true
        )
      )
      AND (p_search IS NULL OR f_unaccent(d.name) ILIKE '%' || f_unaccent(p_search) || '%')
      AND (p_status IS NULL OR 
           (p_status = 'active' AND d.active = true) OR
           (p_status = 'inactive' AND d.active = false))
  ),
  counted AS (
    SELECT COUNT(*) as total FROM filtered_disciplines
  )
  SELECT 
    fd.id,
    fd.name,
    fd.description,
    fd.group_id,
    fd.active,
    fd.created_at,
    fd.updated_at,
    c.total
  FROM filtered_disciplines fd
  CROSS JOIN counted c
  ORDER BY
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN fd.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN fd.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN fd.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN fd.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$$;