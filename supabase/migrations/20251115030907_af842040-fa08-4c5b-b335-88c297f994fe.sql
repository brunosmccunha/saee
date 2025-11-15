-- Correção do erro "function max(uuid) does not exist" na função get_user_disciplines_optimized
-- Problema: MAX(g.id) não funciona com UUID
-- Solução: Converter UUID para text, aplicar MAX, depois converter de volta para UUID

CREATE OR REPLACE FUNCTION public.get_user_disciplines_optimized(
  p_user_email TEXT,
  p_search TEXT DEFAULT NULL,
  p_status TEXT DEFAULT NULL,
  p_sort_by TEXT DEFAULT 'name',
  p_sort_order TEXT DEFAULT 'asc',
  p_page INTEGER DEFAULT 1,
  p_page_size INTEGER DEFAULT 25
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
) AS $$
DECLARE
  v_user_id uuid;
  v_is_group_admin boolean := false;
  v_is_clai boolean := false;
  v_user_group_id uuid;
  v_offset integer;
BEGIN
  -- 1. Buscar user_id pelo email
  SELECT u.id INTO v_user_id
  FROM users u
  WHERE u.email = p_user_email;

  -- Se usuário não encontrado, retornar vazio
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;

  -- 2. Calcular offset
  v_offset := (p_page - 1) * p_page_size;

  -- 3. Verificar se é Administrador ou CLAI em QUALQUER perfil
  -- ✅ CORREÇÃO: Converter UUID para text para usar MAX, depois converter de volta
  SELECT 
    MAX(CASE WHEN p.name = 'Administradores' THEN 1 ELSE 0 END)::BOOLEAN,
    MAX(CASE WHEN p.name = 'CLAI' THEN 1 ELSE 0 END)::BOOLEAN,
    MAX(CASE WHEN p.name IN ('Administradores', 'CLAI') THEN g.id::text ELSE NULL END)::uuid
  INTO 
    v_is_group_admin,
    v_is_clai,
    v_user_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  LEFT JOIN groups g ON g.id = p.group_id
  WHERE up.user_id = v_user_id;

  -- 4. Retornar disciplinas com base nas permissões
  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT DISTINCT d.*
    FROM disciplines d
    WHERE
      -- Filtro de grupo baseado em permissões
      (
        v_is_clai = true OR  -- CLAI vê tudo
        (v_is_group_admin = true AND d.group_id = v_user_group_id) OR  -- Admin do grupo vê disciplinas do grupo
        (v_is_group_admin = false AND v_is_clai = false AND d.id IN (
          SELECT ud.discipline_id 
          FROM user_disciplines ud 
          WHERE ud.user_id = v_user_id AND ud.active = true
        ))  -- Outros usuários veem apenas suas disciplinas
      )
      -- Filtro de busca
      AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
      -- Filtro de status
      AND (p_status IS NULL OR 
           (p_status = 'active' AND d.active = true) OR
           (p_status = 'inactive' AND d.active = false))
  ),
  total AS (
    SELECT COUNT(*) as cnt FROM filtered_disciplines
  )
  SELECT 
    fd.id,
    fd.name,
    fd.description,
    fd.group_id,
    fd.active,
    fd.created_at,
    fd.updated_at,
    t.cnt as total_count
  FROM filtered_disciplines fd
  CROSS JOIN total t
  ORDER BY 
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN fd.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN fd.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN fd.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN fd.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;