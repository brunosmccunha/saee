-- 1. Dropar todas as versões da função
DROP FUNCTION IF EXISTS public.get_user_disciplines_optimized(uuid, integer, integer, text, text, text, text);
DROP FUNCTION IF EXISTS public.get_user_disciplines_optimized(text, text, text, text, text, integer, integer);

-- 2. Criar a versão correta com lógica de Admin Geral
CREATE FUNCTION public.get_user_disciplines_optimized(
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
  group_id uuid,
  group_name text,
  created_at timestamptz,
  updated_at timestamptz,
  user_role text,
  user_turno text,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin_geral boolean := false;
  v_is_clai boolean := false;
  v_user_group_id uuid;
  v_offset integer;
  v_limit integer;
BEGIN
  -- Buscar user_id a partir do email
  SELECT u.id INTO v_user_id 
  FROM users u 
  WHERE u.email = p_user_email;

  IF v_user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não encontrado para o email: %', p_user_email;
  END IF;

  -- Verificar se é membro do grupo CLAI
  SELECT EXISTS(
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = v_user_id
    AND g.name = 'CLAI'
  ) INTO v_is_clai;

  -- Verificar se é admin da Administração Geral
  SELECT EXISTS(
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = v_user_id
    AND g.name = 'Administração Geral'
    AND p.name = 'Administradores'
  ) INTO v_is_admin_geral;

  -- Buscar o grupo do usuário (se não for CLAI ou Admin Geral)
  IF NOT v_is_clai AND NOT v_is_admin_geral THEN
    SELECT g.id INTO v_user_group_id
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = v_user_id
    AND p.name = 'Administradores'
    LIMIT 1;
  END IF;

  -- Calcular offset e limit para paginação
  v_offset := (p_page - 1) * p_page_size;
  v_limit := p_page_size;

  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT DISTINCT
      d.id,
      d.name,
      d.description,
      d.active,
      d.group_id,
      g.name as group_name,
      d.created_at,
      d.updated_at,
      ud.role as user_role,
      ud.turno as user_turno
    FROM disciplines d
    LEFT JOIN groups g ON g.id = d.group_id
    LEFT JOIN user_disciplines ud ON ud.discipline_id = d.id AND ud.user_id = v_user_id
    WHERE (
      -- CLAI vê todas as disciplinas
      v_is_clai = true
      OR
      -- Admin Geral vê todas as disciplinas
      v_is_admin_geral = true
      OR
      -- Administrador do grupo vê disciplinas do seu grupo
      (v_user_group_id IS NOT NULL AND d.group_id = v_user_group_id)
      OR
      -- Usuário comum vê apenas suas disciplinas atribuídas
      ud.user_id = v_user_id
    )
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    AND (p_status IS NULL OR 
         (p_status = 'active' AND d.active = true) OR 
         (p_status = 'inactive' AND d.active = false))
  ),
  total AS (
    SELECT COUNT(*) as count FROM filtered_disciplines
  )
  SELECT 
    fd.id,
    fd.name,
    fd.description,
    fd.active,
    fd.group_id,
    fd.group_name,
    fd.created_at,
    fd.updated_at,
    fd.user_role,
    fd.user_turno,
    t.count as total_count
  FROM filtered_disciplines fd
  CROSS JOIN total t
  ORDER BY
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN fd.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN fd.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN fd.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN fd.created_at END DESC
  OFFSET v_offset
  LIMIT v_limit;
END;
$$;