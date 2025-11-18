-- ========================================
-- CORREÇÃO COMPLETA: PERMISSÕES PEA E RAI
-- Data: 2025-01-18
-- ========================================

-- ========================================
-- 1. FUNÇÕES AUXILIARES PARA PAEE
-- ========================================

-- Visualizar PAEE (inclui docentes do curso)
CREATE OR REPLACE FUNCTION public.user_can_view_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
      is_system_admin(v_user_id)
      OR
      EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = v_user_id
          AND p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
      OR
      EXISTS (
        SELECT 1
        FROM user_bonds ub
        JOIN courses c ON c.id = ub.course_id
        WHERE ub.user_id = pa.student_id
          AND ub.type = 'Estudante'
          AND ub.active = true
          AND c.coordenador_id = v_user_id
      )
      OR
      EXISTS (
        SELECT 1
        FROM user_bonds ub
        JOIN course_periods cp ON cp.course_id = ub.course_id
        JOIN course_disciplines cd ON cd.course_period_id = cp.id
        JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
        WHERE ub.user_id = pa.student_id
          AND ub.type = 'Estudante'
          AND ub.active = true
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.user_can_edit_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
      is_system_admin(v_user_id)
      OR
      EXISTS (
        SELECT 1
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = v_user_id
          AND p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
    )
  );
END;
$$;

-- ========================================
-- 2. FUNÇÕES AUXILIARES PARA PEI
-- ========================================

CREATE OR REPLACE FUNCTION public.user_can_view_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
      is_system_admin(v_user_id)
      OR
      EXISTS (
        SELECT 1
        FROM paees pa
        JOIN user_profiles up ON up.user_id = v_user_id
        JOIN profiles p ON p.id = up.profile_id
        WHERE pa.id = pei.paee_id
          AND p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
      OR
      EXISTS (
        SELECT 1
        FROM courses c
        WHERE c.id = pei.course_id
          AND c.coordenador_id = v_user_id
      )
      OR
      EXISTS (
        SELECT 1
        FROM course_periods cp
        JOIN course_disciplines cd ON cd.course_period_id = cp.id
        JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
        WHERE cp.course_id = pei.course_id
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.user_can_edit_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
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
      is_system_admin(v_user_id)
      OR
      EXISTS (
        SELECT 1
        FROM paees pa
        JOIN user_profiles up ON up.user_id = v_user_id
        JOIN profiles p ON p.id = up.profile_id
        WHERE pa.id = pei.paee_id
          AND p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
      OR
      EXISTS (
        SELECT 1
        FROM courses c
        WHERE c.id = pei.course_id
          AND c.coordenador_id = v_user_id
      )
    )
  );
END;
$$;

-- ========================================
-- 3. FUNÇÕES AUXILIARES PARA PEA
-- ========================================

CREATE OR REPLACE FUNCTION public.user_can_view_pea(pea_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE pea.id = pea_uuid
    AND (
      is_system_admin(v_user_id)
      OR
      EXISTS (
        SELECT 1
        FROM paees pa
        JOIN user_profiles up ON up.user_id = v_user_id
        JOIN profiles p ON p.id = up.profile_id
        WHERE pa.id = pei.paee_id
          AND p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
      OR
      EXISTS (
        SELECT 1
        FROM courses c
        WHERE c.id = pei.course_id
          AND c.coordenador_id = v_user_id
      )
      OR
      EXISTS (
        SELECT 1
        FROM course_periods cp
        JOIN course_disciplines cd ON cd.course_period_id = cp.id
        JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
        WHERE cp.course_id = pei.course_id
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.user_can_edit_pea(pea_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM peas pea
    WHERE pea.id = pea_uuid
    AND (
      is_system_admin(v_user_id)
      OR
      pea.teacher_id = v_user_id
    )
  );
END;
$$;

-- ========================================
-- 4. FUNÇÕES AUXILIARES PARA RAI
-- ========================================

CREATE OR REPLACE FUNCTION public.user_can_view_rai(rai_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    WHERE rai.id = rai_uuid
    AND (
      is_system_admin(v_user_id)
      OR
      EXISTS (
        SELECT 1
        FROM paees pa
        JOIN user_profiles up ON up.user_id = v_user_id
        JOIN profiles p ON p.id = up.profile_id
        WHERE pa.id = pei.paee_id
          AND p.group_id = pa.group_id
          AND p.name IN ('Administradores', 'CLAI')
      )
      OR
      EXISTS (
        SELECT 1
        FROM courses c
        WHERE c.id = pei.course_id
          AND c.coordenador_id = v_user_id
      )
      OR
      EXISTS (
        SELECT 1
        FROM course_periods cp
        JOIN course_disciplines cd ON cd.course_period_id = cp.id
        JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
        WHERE cp.course_id = pei.course_id
          AND ud.user_id = v_user_id
          AND ud.active = true
      )
    )
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.user_can_edit_rai(rai_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  RETURN EXISTS (
    SELECT 1
    FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    WHERE rai.id = rai_uuid
    AND (
      is_system_admin(v_user_id)
      OR
      pea.teacher_id = v_user_id
    )
  );
END;
$$;

-- ========================================
-- 5. REMOVER POLÍTICAS QUE DEPENDEM DE user_can_access_pei
-- ========================================

DROP POLICY IF EXISTS "document_comments_select_policy" ON document_comments;
DROP POLICY IF EXISTS "unified_peis_access" ON peis;
DROP POLICY IF EXISTS "unified_peis_update" ON peis;
DROP POLICY IF EXISTS "unified_peis_delete" ON peis;
DROP POLICY IF EXISTS "unified_pei_disciplines_access" ON pei_disciplines;
DROP POLICY IF EXISTS "unified_pei_disciplines_insert" ON pei_disciplines;
DROP POLICY IF EXISTS "unified_pei_disciplines_update" ON pei_disciplines;
DROP POLICY IF EXISTS "unified_pei_disciplines_delete" ON pei_disciplines;
DROP POLICY IF EXISTS "unified_peas_access" ON peas;
DROP POLICY IF EXISTS "unified_peas_insert" ON peas;
DROP POLICY IF EXISTS "unified_peas_update" ON peas;
DROP POLICY IF EXISTS "unified_peas_delete" ON peas;
DROP POLICY IF EXISTS "unified_rais_access" ON rais;
DROP POLICY IF EXISTS "unified_rais_insert" ON rais;
DROP POLICY IF EXISTS "unified_rais_update" ON rais;
DROP POLICY IF EXISTS "unified_rais_delete" ON rais;
DROP POLICY IF EXISTS "pei_modules_select_optimized" ON pei_modules;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - pei_modules" ON pei_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PEA" ON pea_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar módulos PEA" ON pea_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem inserir módulos PEA" ON pea_modules;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - pea_modules" ON pea_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem ver RAIs" ON rai_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar RAIs" ON rai_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem inserir RAIs" ON rai_modules;

-- ========================================
-- 6. POLÍTICAS PARA DOCUMENT_COMMENTS
-- ========================================

CREATE POLICY "document_comments_select" ON document_comments
FOR SELECT TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
  OR (document_type = 'pea' AND user_is_pea_discipline_teacher(auth.uid(), document_id))
  OR (document_type = 'pei' AND user_can_view_pei(document_id))
  OR (document_type = 'rai' AND user_can_view_rai(document_id))
  OR (document_type = 'paee' AND user_can_view_paee(document_id))
);

-- ========================================
-- 7. POLÍTICAS PARA PEIS
-- ========================================

CREATE POLICY "peis_select" ON peis
FOR SELECT TO authenticated
USING (user_can_view_pei(id));

CREATE POLICY "peis_insert" ON peis
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_pei(id));

CREATE POLICY "peis_update" ON peis
FOR UPDATE TO authenticated
USING (user_can_edit_pei(id))
WITH CHECK (user_can_edit_pei(id));

CREATE POLICY "peis_delete" ON peis
FOR DELETE TO authenticated
USING (user_can_edit_pei(id));

-- ========================================
-- 8. POLÍTICAS PARA PEI_DISCIPLINES
-- ========================================

CREATE POLICY "pei_disciplines_select" ON pei_disciplines
FOR SELECT TO authenticated
USING (user_can_view_pei(pei_id));

CREATE POLICY "pei_disciplines_insert" ON pei_disciplines
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_pei(pei_id));

CREATE POLICY "pei_disciplines_update" ON pei_disciplines
FOR UPDATE TO authenticated
USING (user_can_edit_pei(pei_id))
WITH CHECK (user_can_edit_pei(pei_id));

CREATE POLICY "pei_disciplines_delete" ON pei_disciplines
FOR DELETE TO authenticated
USING (user_can_edit_pei(pei_id));

-- ========================================
-- 9. POLÍTICAS PARA PEAS
-- ========================================

CREATE POLICY "peas_select" ON peas
FOR SELECT TO authenticated
USING (user_can_view_pea(id));

CREATE POLICY "peas_insert" ON peas
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_pea(id));

CREATE POLICY "peas_update" ON peas
FOR UPDATE TO authenticated
USING (user_can_edit_pea(id))
WITH CHECK (user_can_edit_pea(id));

CREATE POLICY "peas_delete" ON peas
FOR DELETE TO authenticated
USING (user_can_edit_pea(id));

-- ========================================
-- 10. POLÍTICAS PARA RAIS
-- ========================================

CREATE POLICY "rais_select" ON rais
FOR SELECT TO authenticated
USING (user_can_view_rai(id));

CREATE POLICY "rais_insert" ON rais
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_rai(id));

CREATE POLICY "rais_update" ON rais
FOR UPDATE TO authenticated
USING (user_can_edit_rai(id))
WITH CHECK (user_can_edit_rai(id));

CREATE POLICY "rais_delete" ON rais
FOR DELETE TO authenticated
USING (user_can_edit_rai(id));

-- ========================================
-- 11. POLÍTICAS PARA PEI_MODULES
-- ========================================

CREATE POLICY "pei_modules_select" ON pei_modules
FOR SELECT TO authenticated
USING (user_can_view_pei(pei_id));

CREATE POLICY "pei_modules_insert" ON pei_modules
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_pei(pei_id));

CREATE POLICY "pei_modules_update" ON pei_modules
FOR UPDATE TO authenticated
USING (user_can_edit_pei(pei_id))
WITH CHECK (user_can_edit_pei(pei_id));

CREATE POLICY "pei_modules_delete" ON pei_modules
FOR DELETE TO authenticated
USING (
  is_system_admin(auth.uid())
  OR
  EXISTS (
    SELECT 1
    FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pei.id = pei_modules.pei_id
      AND p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- 12. POLÍTICAS PARA PEA_MODULES
-- ========================================

CREATE POLICY "pea_modules_select" ON pea_modules
FOR SELECT TO authenticated
USING (user_can_view_pea(pea_id));

CREATE POLICY "pea_modules_insert" ON pea_modules
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_pea(pea_id));

CREATE POLICY "pea_modules_update" ON pea_modules
FOR UPDATE TO authenticated
USING (user_can_edit_pea(pea_id))
WITH CHECK (user_can_edit_pea(pea_id));

CREATE POLICY "pea_modules_delete" ON pea_modules
FOR DELETE TO authenticated
USING (user_can_edit_pea(pea_id));

-- ========================================
-- 13. POLÍTICAS PARA RAI_MODULES
-- ========================================

CREATE POLICY "rai_modules_select" ON rai_modules
FOR SELECT TO authenticated
USING (user_can_view_rai(rai_id));

CREATE POLICY "rai_modules_insert" ON rai_modules
FOR INSERT TO authenticated
WITH CHECK (user_can_edit_rai(rai_id));

CREATE POLICY "rai_modules_update" ON rai_modules
FOR UPDATE TO authenticated
USING (user_can_edit_rai(rai_id))
WITH CHECK (user_can_edit_rai(rai_id));

CREATE POLICY "rai_modules_delete" ON rai_modules
FOR DELETE TO authenticated
USING (user_can_edit_rai(rai_id));

-- ========================================
-- 14. REMOVER FUNÇÕES ANTIGAS
-- ========================================

DROP FUNCTION IF EXISTS public.user_can_access_pei(uuid);
DROP FUNCTION IF EXISTS public.user_can_access_pei(text, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pea_module(text, uuid);

-- ========================================
-- FIM DA MIGRAÇÃO
-- ========================================