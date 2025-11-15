
-- PASSO 1: Mover disciplina órfã "Fundamentos da Administração" para João Pessoa
UPDATE disciplines
SET 
  group_id = 'e7ea0b59-2dcb-46c1-8756-0bb6f560e974',
  updated_at = NOW()
WHERE id = '9e13e4e1-9c12-4479-a079-bd84a54aa65a';

-- PASSO 2: Corrigir RPC get_user_disciplines_optimized para Administração Geral ver TUDO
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
) AS $$
DECLARE
  v_user_id UUID;
  v_user_group_id UUID;
  v_is_admin BOOLEAN;
  v_is_clai BOOLEAN;
  v_group_name TEXT;
BEGIN
  -- 1. Obter user_id do email
  SELECT u.id INTO v_user_id
  FROM users u
  WHERE u.email = p_user_email;

  IF v_user_id IS NULL THEN
    RETURN;
  END IF;

  -- 2. Verificar se é Admin de Sistema
  IF is_system_admin(p_user_email) THEN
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

  -- 3. Obter grupo do usuário
  SELECT up.profile_id INTO v_user_group_id
  FROM user_profiles up
  WHERE up.user_id = v_user_id
  LIMIT 1;

  -- 4. Verificar se é Administrador ou CLAI
  SELECT 
    p.name = 'Administradores' INTO v_is_admin
  FROM profiles p
  WHERE p.id = v_user_group_id;

  SELECT 
    p.name = 'CLAI' INTO v_is_clai
  FROM profiles p
  WHERE p.id = v_user_group_id;

  -- 5. Obter nome do grupo
  SELECT g.name INTO v_group_name
  FROM profiles p
  JOIN groups g ON g.id = p.group_id
  WHERE p.id = v_user_group_id;

  -- 6. REGRA ESPECIAL: Se é Admin da "Administração Geral", ver TODAS as disciplinas
  IF v_is_admin AND v_group_name = 'Administração Geral' THEN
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

  -- 7. Se é Admin ou CLAI (mas não da Administração Geral), ver disciplinas do grupo
  IF v_is_admin OR v_is_clai THEN
    RETURN QUERY
    WITH admin_disciplines AS (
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
      JOIN profiles p ON p.group_id = d.group_id
      WHERE p.id = v_user_group_id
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
    SELECT * FROM admin_disciplines;
    RETURN;
  END IF;

  -- 8. Usuário normal: ver apenas disciplinas atribuídas
  RETURN QUERY
  WITH user_disciplines AS (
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
    JOIN user_disciplines ud ON ud.discipline_id = d.id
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
  SELECT * FROM user_disciplines;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;
