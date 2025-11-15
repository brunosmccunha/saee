-- ========================================
-- CORREÇÃO CRÍTICA: get_user_disciplines_optimized
-- Corrige verificação de CLAI de GRUPO para PERFIL
-- ========================================

DROP FUNCTION IF EXISTS public.get_user_disciplines_optimized(text, text, text, text, text, integer, integer);

CREATE OR REPLACE FUNCTION public.get_user_disciplines_optimized(
  p_user_email text,
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_sort_by text DEFAULT 'name',
  p_sort_order text DEFAULT 'asc',
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25
)
RETURNS TABLE(
  id uuid,
  name text,
  description text,
  active boolean,
  created_at timestamptz,
  updated_at timestamptz,
  group_id uuid,
  group_name text,
  total_count bigint,
  user_role text,
  user_turno text
) 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin_geral boolean := false;
  v_is_clai boolean := false;
  v_user_group_id uuid;
  v_offset integer;
  v_limit integer;
BEGIN
  -- Buscar user_id pelo email
  SELECT u.id INTO v_user_id 
  FROM users u 
  WHERE u.email = p_user_email;
  
  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não encontrado: %', p_user_email;
  END IF;
  
  -- ✅ CORREÇÃO: Verificar se o usuário tem PERFIL 'CLAI' (não grupo)
  SELECT EXISTS(
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id
    AND p.name = 'CLAI'
  ) INTO v_is_clai;
  
  -- Verificar se é Administrador do grupo Administração Geral
  SELECT EXISTS(
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = v_user_id
    AND g.name = 'Administração Geral'
    AND p.name = 'Administradores'
  ) INTO v_is_admin_geral;
  
  -- Buscar group_id do usuário (primeiro perfil encontrado)
  SELECT p.group_id INTO v_user_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id
  LIMIT 1;
  
  -- Calcular paginação
  v_offset := (p_page - 1) * p_page_size;
  v_limit := p_page_size;
  
  -- Retornar disciplinas com filtros e paginação
  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT DISTINCT
      d.id,
      d.name,
      d.description,
      d.active,
      d.created_at,
      d.updated_at,
      d.group_id,
      g.name as group_name,
      ud.role as user_role,
      ud.turno as user_turno
    FROM disciplines d
    LEFT JOIN groups g ON g.id = d.group_id
    LEFT JOIN user_disciplines ud ON ud.discipline_id = d.id AND ud.user_id = v_user_id
    WHERE (
      -- ✅ CLAI vê todas as disciplinas do seu grupo
      (v_is_clai = true AND EXISTS(
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = v_user_id AND p.group_id = d.group_id
      ))
      -- Administrador Geral vê tudo
      OR v_is_admin_geral = true
      -- Usuário vê disciplinas do seu grupo
      OR (v_user_group_id IS NOT NULL AND d.group_id = v_user_group_id)
      -- Usuário vê disciplinas atribuídas a ele
      OR ud.user_id = v_user_id
    )
    -- Filtro de busca
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    -- Filtro de status
    AND (p_status IS NULL OR 
         (p_status = 'ativo' AND d.active = true) OR 
         (p_status = 'inativo' AND d.active = false))
  ),
  total AS (
    SELECT COUNT(*) as count FROM filtered_disciplines
  )
  SELECT 
    fd.id,
    fd.name,
    fd.description,
    fd.active,
    fd.created_at,
    fd.updated_at,
    fd.group_id,
    fd.group_name,
    t.count as total_count,
    fd.user_role,
    fd.user_turno
  FROM filtered_disciplines fd
  CROSS JOIN total t
  ORDER BY 
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN fd.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN fd.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN fd.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN fd.created_at END DESC,
    CASE WHEN p_sort_by = 'updated_at' AND p_sort_order = 'asc' THEN fd.updated_at END ASC,
    CASE WHEN p_sort_by = 'updated_at' AND p_sort_order = 'desc' THEN fd.updated_at END DESC
  OFFSET v_offset
  LIMIT v_limit;
END;
$$;