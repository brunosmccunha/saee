-- =====================================================
-- CORREÇÃO COMPLETA: Acesso do Coordenador de Curso
-- =====================================================
-- Garante que coordenadores vejam APENAS dados dos cursos que coordenam
-- =====================================================

-- ====================
-- PARTE 1: Dropar Políticas que Dependem das Funções
-- ====================

-- Dropar políticas de peis
DROP POLICY IF EXISTS unified_peis_access ON peis;
DROP POLICY IF EXISTS unified_peis_update ON peis;
DROP POLICY IF EXISTS unified_peis_delete ON peis;
DROP POLICY IF EXISTS unified_peis_insert ON peis;

-- Dropar políticas de pei_disciplines
DROP POLICY IF EXISTS unified_pei_disciplines_access ON pei_disciplines;
DROP POLICY IF EXISTS unified_pei_disciplines_insert ON pei_disciplines;
DROP POLICY IF EXISTS unified_pei_disciplines_update ON pei_disciplines;
DROP POLICY IF EXISTS unified_pei_disciplines_delete ON pei_disciplines;

-- Dropar políticas de peas
DROP POLICY IF EXISTS unified_peas_access ON peas;
DROP POLICY IF EXISTS unified_peas_insert ON peas;
DROP POLICY IF EXISTS unified_peas_update ON peas;
DROP POLICY IF EXISTS unified_peas_delete ON peas;

-- Dropar políticas de rais
DROP POLICY IF EXISTS unified_rais_access ON rais;
DROP POLICY IF EXISTS unified_rais_insert ON rais;
DROP POLICY IF EXISTS unified_rais_update ON rais;
DROP POLICY IF EXISTS unified_rais_delete ON rais;

-- ====================
-- PARTE 2: Recriar Funções de Acesso
-- ====================

-- 2.1. Revisar user_can_access_paee
DROP FUNCTION IF EXISTS user_can_access_paee(uuid);
CREATE OR REPLACE FUNCTION user_can_access_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = paee_uuid
    AND (
      -- Admin sistema
      is_system_admin(v_user_id)
      OR
      -- Próprio estudante
      pa.student_id = v_user_id
      OR
      -- Admin de grupo
      user_is_group_admin(v_user_id, pa.group_id)
      OR
      -- CLAI do grupo
      EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = v_user_id
          AND p.name = 'CLAI'
          AND p.group_id = pa.group_id
      )
      OR
      -- Responsável do estudante
      EXISTS (
        SELECT 1
        FROM users u
        WHERE u.id = pa.student_id
          AND u.responsible_id = v_user_id
      )
      OR
      -- Coordenador de curso (via PEIs)
      EXISTS (
        SELECT 1
        FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
          AND c.coordenador_id = v_user_id
      )
      OR
      -- Docente de disciplina vinculada (via PEI → PEA)
      EXISTS (
        SELECT 1
        FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
        WHERE pei.paee_id = pa.id
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$function$;

-- 2.2. Revisar user_can_access_pei
DROP FUNCTION IF EXISTS user_can_access_pei(uuid);
CREATE OR REPLACE FUNCTION user_can_access_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM peis pei
    WHERE pei.id = pei_uuid
    AND (
      -- Admin sistema
      is_system_admin(v_user_id)
      OR
      -- Coordenador do PEI (geralmente CLAI)
      pei.coordinator_id = v_user_id
      OR
      -- Coordenador do curso
      EXISTS (
        SELECT 1
        FROM courses c
        WHERE c.id = pei.course_id
          AND c.coordenador_id = v_user_id
      )
      OR
      -- Acesso via PAEE
      user_can_access_paee(pei.paee_id)
      OR
      -- Docente de disciplina do PEI
      EXISTS (
        SELECT 1
        FROM pei_disciplines pd
        JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
        WHERE pd.pei_id = pei.id
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$function$;

-- ====================
-- PARTE 3: Recriar Políticas RLS
-- ====================

-- 3.1. PAEES
DROP POLICY IF EXISTS unified_paees_access ON paees;
DROP POLICY IF EXISTS unified_paees_update ON paees;
DROP POLICY IF EXISTS unified_paees_delete ON paees;

CREATE POLICY unified_paees_access
ON paees
FOR SELECT
TO authenticated
USING (user_can_access_paee(id));

CREATE POLICY unified_paees_update
ON paees
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR student_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id AND u.responsible_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name = 'CLAI'
      AND p.group_id = paees.group_id
  )
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name = 'CLAI'
      AND p.group_id = paees.group_id
  )
);

CREATE POLICY unified_paees_delete
ON paees
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
);

-- 3.2. PEIS - Recriar usando função
CREATE POLICY unified_peis_access
ON peis
FOR SELECT
TO authenticated
USING ((id IS NULL) OR user_can_access_pei(id));

CREATE POLICY unified_peis_update
ON peis
FOR UPDATE
TO authenticated
USING (user_can_access_pei(id))
WITH CHECK (user_can_access_pei(id));

CREATE POLICY unified_peis_delete
ON peis
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_can_access_pei(id)
);

-- 3.3. PEI_DISCIPLINES
CREATE POLICY unified_pei_disciplines_access
ON pei_disciplines
FOR SELECT
TO authenticated
USING (user_can_access_pei(pei_id));

CREATE POLICY unified_pei_disciplines_insert
ON pei_disciplines
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_can_access_pei(pei_id)
);

CREATE POLICY unified_pei_disciplines_update
ON pei_disciplines
FOR UPDATE
TO authenticated
USING (user_can_access_pei(pei_id))
WITH CHECK (user_can_access_pei(pei_id));

CREATE POLICY unified_pei_disciplines_delete
ON pei_disciplines
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_can_access_pei(pei_id)
);

-- 3.4. PEAS
CREATE POLICY unified_peas_access
ON peas
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = peas.pei_discipline_id))
);

CREATE POLICY unified_peas_insert
ON peas
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = peas.pei_discipline_id))
);

CREATE POLICY unified_peas_update
ON peas
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = peas.pei_discipline_id))
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR teacher_id = auth.uid()
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = peas.pei_discipline_id))
);

CREATE POLICY unified_peas_delete
ON peas
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_can_access_pei((SELECT pei_id FROM pei_disciplines WHERE id = peas.pei_discipline_id))
);

-- 3.5. RAIS
CREATE POLICY unified_rais_access
ON rais
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM peas pea
    WHERE pea.id = rais.pea_id
      AND pea.teacher_id = auth.uid()
  )
  OR user_can_access_pei((
    SELECT pd.pei_id
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE pea.id = rais.pea_id
  ))
);

CREATE POLICY unified_rais_insert
ON rais
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM peas pea
    WHERE pea.id = rais.pea_id
      AND pea.teacher_id = auth.uid()
  )
  OR user_can_access_pei((
    SELECT pd.pei_id
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE pea.id = rais.pea_id
  ))
);

CREATE POLICY unified_rais_update
ON rais
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM peas pea
    WHERE pea.id = rais.pea_id
      AND pea.teacher_id = auth.uid()
  )
  OR user_can_access_pei((
    SELECT pd.pei_id
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE pea.id = rais.pea_id
  ))
)
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM peas pea
    WHERE pea.id = rais.pea_id
      AND pea.teacher_id = auth.uid()
  )
  OR user_can_access_pei((
    SELECT pd.pei_id
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE pea.id = rais.pea_id
  ))
);

CREATE POLICY unified_rais_delete
ON rais
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_can_access_pei((
    SELECT pd.pei_id
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE pea.id = rais.pea_id
  ))
);

-- 3.6. COURSES - Corrigir política (remover OR true)
DROP POLICY IF EXISTS courses_select_temp ON courses;
DROP POLICY IF EXISTS courses_select ON courses;
DROP POLICY IF EXISTS group_admins_view_group_courses ON courses;

CREATE POLICY courses_select
ON courses
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR
  -- Admin/CLAI do grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = courses.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  -- Coordenador do curso
  coordenador_id = auth.uid()
);

-- ====================
-- PARTE 4: Ajustar get_user_disciplines_optimized
-- ====================

DROP FUNCTION IF EXISTS get_user_disciplines_optimized(text, integer, integer, text, text, text);
CREATE OR REPLACE FUNCTION get_user_disciplines_optimized(
  p_user_email text,
  p_page integer DEFAULT 1,
  p_per_page integer DEFAULT 50,
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_sort_by text DEFAULT 'name'
)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  active boolean,
  created_at timestamptz,
  updated_at timestamptz,
  group_id uuid,
  teacher_count bigint,
  course_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid;
  v_is_admin_geral boolean := false;
  v_is_clai boolean := false;
  v_user_group_ids uuid[];
BEGIN
  -- Buscar ID e grupos do usuário
  SELECT u.id INTO v_user_id
  FROM users u
  WHERE u.email = p_user_email;
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  -- Verificar se é admin geral
  v_is_admin_geral := is_system_admin(v_user_id);
  
  -- Buscar grupos do usuário e verificar CLAI
  SELECT 
    array_agg(DISTINCT p.group_id),
    bool_or(p.name = 'CLAI')
  INTO v_user_group_ids, v_is_clai
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id;
  
  RETURN QUERY
  WITH filtered_disciplines AS (
    SELECT DISTINCT d.*
    FROM disciplines d
    LEFT JOIN user_disciplines ud ON ud.discipline_id = d.id AND ud.user_id = v_user_id
    WHERE (
      -- Admin geral vê tudo
      v_is_admin_geral = true
      OR
      -- CLAI vê disciplinas do grupo
      (v_is_clai = true AND d.group_id = ANY(v_user_group_ids))
      OR
      -- Coordenador de curso vê disciplinas dos cursos que coordena
      EXISTS (
        SELECT 1
        FROM course_disciplines cd
        JOIN course_periods cp ON cp.id = cd.course_period_id
        JOIN courses c ON c.id = cp.course_id
        WHERE cd.discipline_id = d.id
          AND c.coordenador_id = v_user_id
      )
      OR
      -- Docente vê disciplinas onde tem vínculo
      (ud.user_id = v_user_id AND ud.active = true)
    )
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    AND (p_status IS NULL OR (p_status = 'active' AND d.active = true) OR (p_status = 'inactive' AND d.active = false))
  ),
  paginated AS (
    SELECT fd.*
    FROM filtered_disciplines fd
    ORDER BY
      CASE WHEN p_sort_by = 'name' THEN fd.name END,
      CASE WHEN p_sort_by = 'created_at' THEN fd.created_at END DESC
    LIMIT p_per_page
    OFFSET (p_page - 1) * p_per_page
  )
  SELECT 
    p.id,
    p.name,
    p.description,
    p.active,
    p.created_at,
    p.updated_at,
    p.group_id,
    COUNT(DISTINCT ud.user_id) as teacher_count,
    COUNT(DISTINCT cd.course_period_id) as course_count
  FROM paginated p
  LEFT JOIN user_disciplines ud ON ud.discipline_id = p.id AND ud.active = true
  LEFT JOIN course_disciplines cd ON cd.discipline_id = p.id AND cd.active = true
  GROUP BY p.id, p.name, p.description, p.active, p.created_at, p.updated_at, p.group_id
  ORDER BY
    CASE WHEN p_sort_by = 'name' THEN p.name END,
    CASE WHEN p_sort_by = 'created_at' THEN p.created_at END DESC;
END;
$function$;

-- ====================
-- PARTE 5: User Disciplines RLS
-- ====================

ALTER TABLE user_disciplines ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS user_disciplines_select ON user_disciplines;
DROP POLICY IF EXISTS user_disciplines_insert ON user_disciplines;
DROP POLICY IF EXISTS user_disciplines_update ON user_disciplines;
DROP POLICY IF EXISTS user_disciplines_delete ON user_disciplines;

CREATE POLICY user_disciplines_select
ON user_disciplines
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1
    FROM disciplines d
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = user_disciplines.discipline_id
      AND p.group_id = d.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = user_disciplines.discipline_id
      AND c.coordenador_id = auth.uid()
  )
  OR
  user_disciplines.user_id = auth.uid()
);

CREATE POLICY user_disciplines_insert
ON user_disciplines
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1
    FROM disciplines d
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = user_disciplines.discipline_id
      AND p.group_id = d.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = user_disciplines.discipline_id
      AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY user_disciplines_update
ON user_disciplines
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1
    FROM disciplines d
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = user_disciplines.discipline_id
      AND p.group_id = d.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = user_disciplines.discipline_id
      AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY user_disciplines_delete
ON user_disciplines
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1
    FROM disciplines d
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = user_disciplines.discipline_id
      AND p.group_id = d.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = user_disciplines.discipline_id
      AND c.coordenador_id = auth.uid()
  )
);

-- ====================
-- PARTE 6: Ajustar Alerta PEI
-- ====================

DROP TRIGGER IF EXISTS trigger_criar_alerta_pei ON peis;
DROP FUNCTION IF EXISTS criar_alerta_pei();

CREATE OR REPLACE FUNCTION criar_alerta_pei()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_course_coordinator_id uuid;
BEGIN
  IF NEW.periodicidade_avaliacao IS NOT NULL AND NEW.proxima_avaliacao_em IS NOT NULL THEN
    SELECT c.coordenador_id INTO v_course_coordinator_id
    FROM courses c WHERE c.id = NEW.course_id;
    
    DELETE FROM deadline_alerts WHERE tipo = 'PEI' AND registro_id = NEW.id;
    
    INSERT INTO deadline_alerts (
      tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id,
      dias_ate_vencimento, status
    )
    VALUES (
      'PEI', NEW.id, NEW.proxima_avaliacao_em, NEW.coordinator_id,
      COALESCE(v_course_coordinator_id, NEW.coordinator_id),
      NEW.proxima_avaliacao_em - CURRENT_DATE,
      CASE 
        WHEN NEW.proxima_avaliacao_em < CURRENT_DATE THEN 'vencido'
        WHEN NEW.proxima_avaliacao_em <= CURRENT_DATE + INTERVAL '7 days' THEN 'urgente'
        ELSE 'pendente'
      END
    );
  ELSE
    DELETE FROM deadline_alerts WHERE tipo = 'PEI' AND registro_id = NEW.id;
  END IF;
  RETURN NEW;
END;
$function$;

CREATE TRIGGER trigger_criar_alerta_pei
AFTER INSERT OR UPDATE ON peis
FOR EACH ROW EXECUTE FUNCTION criar_alerta_pei();

-- Backfill alertas PEI
UPDATE deadline_alerts da
SET coordenador_id = c.coordenador_id
FROM peis pei
JOIN courses c ON c.id = pei.course_id
WHERE da.tipo = 'PEI' AND da.registro_id = pei.id
  AND c.coordenador_id IS NOT NULL
  AND (da.coordenador_id IS NULL OR da.coordenador_id != c.coordenador_id);