-- ========================================
-- MIGRAÇÃO CORRETIVA COMPLETA
-- Corrige assinatura de get_user_disciplines_optimized (p_user_email)
-- e recria política unified_peis_insert
-- ========================================

-- PASSO 1: Limpar todas as versões da função get_user_disciplines_optimized
DO $$ 
DECLARE 
  r RECORD;
BEGIN
  FOR r IN 
    SELECT oid::regprocedure::text as func_signature
    FROM pg_proc 
    WHERE proname = 'get_user_disciplines_optimized'
      AND pronamespace = 'public'::regnamespace
  LOOP
    EXECUTE format('DROP FUNCTION %s CASCADE', r.func_signature);
  END LOOP;
END $$;

-- PASSO 2: Criar função correta com p_user_email (não p_user_id)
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
  group_id uuid,
  created_at timestamptz,
  updated_at timestamptz,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_system_admin boolean := false;
  v_is_clai boolean := false;
  v_is_group_admin boolean := false;
  v_user_group_ids uuid[];
  v_offset integer;
BEGIN
  -- 1. Buscar user_id pelo email
  SELECT u.id INTO v_user_id
  FROM users u
  WHERE u.email = p_user_email;

  IF v_user_id IS NULL THEN
    RETURN;
  END IF;

  -- 2. Verificar System Admin
  v_is_system_admin := is_system_admin(v_user_id);

  -- 3. Verificar CLAI e Admin de Grupo via profiles
  SELECT
    bool_or(p.name = 'CLAI'),
    bool_or(p.name = 'Administradores')
  INTO
    v_is_clai,
    v_is_group_admin
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id;

  -- 4. Buscar grupos do usuário
  SELECT array_agg(DISTINCT p.group_id)
  INTO v_user_group_ids
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id
    AND p.group_id IS NOT NULL;

  v_offset := (p_page - 1) * p_page_size;

  -- 5. Retornar disciplinas filtradas
  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT DISTINCT d.*
    FROM disciplines d
    LEFT JOIN user_disciplines ud
      ON ud.discipline_id = d.id
     AND ud.user_id = v_user_id
     AND ud.active = true
    WHERE (
      -- a) System Admin vê tudo
      v_is_system_admin = true
      OR
      -- b) CLAI vê disciplinas dos grupos onde tem perfil CLAI
      (v_is_clai = true AND d.group_id = ANY(v_user_group_ids))
      OR
      -- c) Admin de Grupo vê disciplinas dos grupos onde é Administrador
      (
        v_is_group_admin = true
        AND d.group_id IN (
          SELECT DISTINCT p.group_id
          FROM user_profiles up
          JOIN profiles p ON p.id = up.profile_id
          WHERE up.user_id = v_user_id
            AND p.name = 'Administradores'
        )
      )
      OR
      -- d) Coordenador vê disciplinas dos cursos que coordena
      EXISTS (
        SELECT 1
        FROM course_disciplines cd
        JOIN course_periods cp ON cp.id = cd.course_period_id
        JOIN courses c ON c.id = cp.course_id
        WHERE cd.discipline_id = d.id
          AND c.coordenador_id = v_user_id
      )
      OR
      -- e) Docente vê disciplinas onde tem vínculo ativo
      (ud.user_id = v_user_id)
    )
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    AND (p_status IS NULL OR
         (p_status = 'active' AND d.active = true) OR
         (p_status = 'inactive' AND d.active = false))
  ),
  total AS (
    SELECT COUNT(*) AS count FROM filtered_disciplines
  )
  SELECT
    fd.id,
    fd.name,
    fd.description,
    fd.active,
    fd.group_id,
    fd.created_at,
    fd.updated_at,
    t.count AS total_count
  FROM filtered_disciplines fd
  CROSS JOIN total t
  ORDER BY
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN fd.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN fd.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN fd.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN fd.created_at END DESC
  OFFSET v_offset
  LIMIT p_page_size;
END;
$$;

COMMENT ON FUNCTION public.get_user_disciplines_optimized IS 
'Retorna disciplinas filtradas por perfil: System Admin vê tudo, CLAI/Admin veem do grupo, Coordenadores veem dos cursos, Docentes veem onde têm vínculo.';

-- PASSO 3: Recriar política RLS unified_peis_insert
DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid()) OR
  (
    -- 1) PAEE e Curso devem estar no MESMO grupo
    (SELECT pa.group_id FROM paees pa WHERE pa.id = paee_id) =
    (SELECT c.group_id FROM courses c WHERE c.id = course_id)
    AND
    -- 2) Usuário deve ter permissão:
    (
      -- 2a) Admin/CLAI do grupo do PAEE
      paee_id IN (
        SELECT pa.id
        FROM paees pa
        JOIN user_profiles up ON up.user_id = auth.uid()
        JOIN profiles p ON p.id = up.profile_id
        WHERE p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
      OR
      -- 2b) Coordenador do curso
      course_id IN (
        SELECT c.id
        FROM courses c
        WHERE c.coordenador_id = auth.uid()
      )
    )
  )
);

COMMENT ON POLICY "unified_peis_insert" ON peis IS
'Permite INSERT de PEI quando PAEE e Curso estão no mesmo grupo E usuário é Admin/CLAI do grupo OU coordenador do curso.';