-- ========================================
-- CORREÇÃO COMPLETA DA HIERARQUIA DE PERMISSÕES
-- ========================================

-- 1. Corrigir get_user_disciplines_optimized
-- Administradores veem TODAS as disciplinas do grupo (early return)
-- CLAI e Coordenadores têm regras específicas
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
  v_is_clai BOOLEAN := FALSE;
  v_is_coordinator BOOLEAN := FALSE;
  v_user_group_id UUID;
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
  
  -- 1. Verificar se é Administrador de algum grupo
  SELECT p.group_id INTO v_user_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id AND p.name = 'Administradores'
  LIMIT 1;
  
  v_is_admin := (v_user_group_id IS NOT NULL);
  
  -- 2. Se é Admin, retornar TODAS as disciplinas do grupo (early return)
  IF v_is_admin THEN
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
    SELECT * FROM admin_disciplines;
    RETURN;
  END IF;
  
  -- 3. Verificar se é CLAI
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;
  
  -- 4. Verificar se é Coordenador
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id AND p.name = 'Coordenadores de Cursos'
  ) INTO v_is_coordinator;
  
  -- 5. Se CLAI, pegar group_ids dos perfis CLAI
  IF v_is_clai THEN
    SELECT ARRAY_AGG(DISTINCT p.group_id)
    INTO v_group_ids
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = v_user_id AND p.name = 'CLAI';
  END IF;
  
  -- 6. Se Coordenador, pegar group_ids dos cursos que coordena
  IF v_is_coordinator THEN
    SELECT ARRAY_AGG(DISTINCT c.group_id)
    INTO v_group_ids
    FROM courses c
    WHERE c.coordenador_id = v_user_id AND c.active = true;
  END IF;
  
  -- 7. Se docente (mas não CLAI/Coordenador), pegar discipline_ids atribuídas
  IF v_user_type = 'Docente' AND NOT v_is_clai AND NOT v_is_coordinator THEN
    SELECT ARRAY_AGG(ud.discipline_id)
    INTO v_discipline_ids
    FROM user_disciplines ud
    WHERE ud.user_id = v_user_id AND ud.active = true;
    
    IF v_discipline_ids IS NULL OR array_length(v_discipline_ids, 1) IS NULL THEN
      RETURN;
    END IF;
  END IF;
  
  -- Query final para CLAI, Coordenador ou Docente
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
      -- Filtro por CLAI ou Coordenador (baseado em group_id)
      ((v_is_clai OR v_is_coordinator) AND d.group_id = ANY(v_group_ids))
      -- Filtro por docente (baseado em discipline_ids)
      OR (v_user_type = 'Docente' AND NOT v_is_clai AND NOT v_is_coordinator AND d.id = ANY(v_discipline_ids))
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

-- 2. Corrigir get_all_rais_for_export
-- Adicionar verificação de Administrador do grupo
CREATE OR REPLACE FUNCTION get_all_rais_for_export()
RETURNS TABLE(
  rai_id uuid,
  rai_status text,
  pea_id uuid,
  discipline_name text,
  teacher_name text,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_email text;
  v_user_id uuid;
  v_is_admin boolean;
  v_user_group_id uuid;
BEGIN
  v_user_email := (auth.jwt() ->> 'email');
  
  SELECT id INTO v_user_id 
  FROM users 
  WHERE email = v_user_email;
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  v_is_admin := is_system_admin(v_user_email);
  
  -- Verificar se é Administrador de algum grupo
  SELECT p.group_id INTO v_user_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id AND p.name = 'Administradores'
  LIMIT 1;
  
  RETURN QUERY
  SELECT 
    r.id as rai_id,
    r.status as rai_status,
    r.pea_id,
    d.name as discipline_name,
    t.name as teacher_name,
    u.id as student_id,
    u.name as student_name,
    ub.identifier as student_identifier,
    c.name as course_name
  FROM rais r
  JOIN peas p ON p.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN users t ON t.id = p.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN user_bonds ub ON ub.user_id = u.id AND ub.type = 'Estudante' AND ub.active = true
  WHERE 
    v_is_admin = true                           -- System Admin (Administração Geral)
    OR (c.coordenador_id = v_user_id)           -- Coordenador do Curso
    OR (p.teacher_id = v_user_id)               -- Professor da disciplina
    OR (pa.group_id = v_user_group_id)          -- Administrador do Grupo
    OR (pa.student_id IN (                      -- Responsável do estudante menor
      SELECT gums.student_id 
      FROM get_user_minor_students(v_user_id) gums
    ))
  ORDER BY r.created_at DESC;
END;
$$;