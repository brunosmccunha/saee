-- ============================================================================
-- CORREÇÃO COMPLETA DAS POLÍTICAS RLS - Eliminar chamadas email
-- ============================================================================

-- ============================================
-- ETAPA 1: RECRIAR POLÍTICAS DE COURSES
-- ============================================

DROP POLICY IF EXISTS courses_select_policy ON courses;
CREATE POLICY courses_select_policy ON courses
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR coordenador_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM user_bonds ub
    WHERE ub.user_id = auth.uid()
      AND ub.active = true
      AND (ub.course_id = courses.id OR ub.course_id IS NULL)
  )
);

DROP POLICY IF EXISTS group_admins_view_group_courses ON courses;
CREATE POLICY group_admins_view_group_courses ON courses
FOR SELECT
TO public
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      AND p.group_id = courses.group_id
  )
  OR coordenador_id = auth.uid()
);

-- ============================================
-- ETAPA 2: RECRIAR POLÍTICAS DE DISCIPLINES
-- ============================================

DROP POLICY IF EXISTS group_admins_view_all_disciplines ON disciplines;
CREATE POLICY group_admins_view_all_disciplines ON disciplines
FOR SELECT
TO public
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
      AND p.group_id = disciplines.group_id
  )
);

-- ============================================
-- ETAPA 3: RECRIAR POLÍTICAS DE PAEES
-- ============================================

DROP POLICY IF EXISTS paees_select_optimized ON paees;
CREATE POLICY paees_select_optimized ON paees
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name = 'Coordenadores de Cursos'
      AND p.group_id = paees.group_id
  )
  OR student_id = auth.uid()
  OR EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id
      AND u.responsible_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id OR ub.course_id IS NULL
    WHERE ub.user_id = auth.uid()
      AND ub.active = true
      AND ub.type = 'Docente'
      AND (ub.course_id IS NULL OR c.group_id = paees.group_id)
  )
);

-- ============================================
-- ETAPA 4: RECRIAR POLÍTICAS DE PEIS
-- ============================================

DROP POLICY IF EXISTS peis_select_optimized ON peis;
CREATE POLICY peis_select_optimized ON peis
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR coordinator_id = auth.uid()
  OR EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = peis.paee_id
      AND user_is_group_admin(auth.uid(), pa.group_id)
  )
  OR EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = peis.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
  OR EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = peis.paee_id
      AND pa.student_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = peis.paee_id
      AND u.responsible_id = auth.uid()
  )
  OR EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN paees pa ON pa.id = peis.paee_id
    JOIN courses c ON c.id = peis.course_id
    WHERE ub.user_id = auth.uid()
      AND ub.active = true
      AND ub.type = 'Docente'
      AND (ub.course_id = peis.course_id OR ub.course_id IS NULL)
      AND c.group_id = pa.group_id
  )
);

-- ============================================
-- ETAPA 5: CORRIGIR OUTRAS POLÍTICAS
-- ============================================

-- Verificar e corrigir grupos
DROP POLICY IF EXISTS groups_select_policy ON groups;
CREATE POLICY groups_select_policy ON groups
FOR SELECT
TO public
USING (
  can_view_group(id, auth.uid())
);

-- Verificar e corrigir document_comments
DROP POLICY IF EXISTS document_comments_select_policy ON document_comments;
CREATE POLICY document_comments_select_policy ON document_comments
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
  OR (document_type = 'pea' AND user_is_pea_discipline_teacher(auth.uid(), document_id))
  OR (document_type = 'pei' AND user_can_access_pei(get_current_user_email(), document_id))
  OR (document_type = 'rai' AND user_is_rai_teacher(get_current_user_email(), document_id))
);

DROP POLICY IF EXISTS document_comments_insert_policy ON document_comments;
CREATE POLICY document_comments_insert_policy ON document_comments
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
);

DROP POLICY IF EXISTS document_comments_update_policy ON document_comments;
CREATE POLICY document_comments_update_policy ON document_comments
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
);

-- Corrigir paees update/insert/delete
DROP POLICY IF EXISTS paees_update_policy ON paees;
CREATE POLICY paees_update_policy ON paees
FOR UPDATE
TO authenticated
USING (
  user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1
    FROM peis p
    WHERE p.paee_id = paees.id
      AND p.coordinator_id = auth.uid()
  )
)
WITH CHECK (
  user_is_group_admin(auth.uid(), group_id)
  OR EXISTS (
    SELECT 1
    FROM peis p
    WHERE p.paee_id = paees.id
      AND p.coordinator_id = auth.uid()
  )
);

-- Corrigir audit_logs
DROP POLICY IF EXISTS admins_view_audit_logs ON audit_logs;
CREATE POLICY admins_view_audit_logs ON audit_logs
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'system_admin'::app_role)
);

-- Corrigir performance_logs
DROP POLICY IF EXISTS admins_view_performance_logs ON performance_logs;
CREATE POLICY admins_view_performance_logs ON performance_logs
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
);

-- Corrigir paee_access_log
DROP POLICY IF EXISTS "System admins view access logs" ON paee_access_log;
CREATE POLICY "System admins view access logs" ON paee_access_log
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
);

-- Corrigir activation_codes
DROP POLICY IF EXISTS admins_view_activation_codes ON activation_codes;
CREATE POLICY admins_view_activation_codes ON activation_codes
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR has_role(auth.uid(), 'clai_admin'::app_role)
  OR created_by = auth.uid()
);

DROP POLICY IF EXISTS admins_insert_activation_codes ON activation_codes;
CREATE POLICY admins_insert_activation_codes ON activation_codes
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR has_role(auth.uid(), 'clai_admin'::app_role)
);

DROP POLICY IF EXISTS admins_update_activation_codes ON activation_codes;
CREATE POLICY admins_update_activation_codes ON activation_codes
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR has_role(auth.uid(), 'clai_admin'::app_role)
);

DROP POLICY IF EXISTS admins_delete_unused_codes ON activation_codes;
CREATE POLICY admins_delete_unused_codes ON activation_codes
FOR DELETE
TO authenticated
USING (
  (is_system_admin(auth.uid()) OR has_role(auth.uid(), 'clai_admin'::app_role))
  AND used_at IS NULL
);

-- Corrigir groups
DROP POLICY IF EXISTS groups_modify_policy ON groups;
CREATE POLICY groups_modify_policy ON groups
FOR ALL
TO authenticated
USING (
  is_system_admin(auth.uid())
)
WITH CHECK (
  is_system_admin(auth.uid())
);

DROP POLICY IF EXISTS groups_delete_protected_policy ON groups;
CREATE POLICY groups_delete_protected_policy ON groups
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  AND NOT is_protected
);

-- Corrigir module_edit_history
DROP POLICY IF EXISTS module_edit_history_select_policy ON module_edit_history;
CREATE POLICY module_edit_history_select_policy ON module_edit_history
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR editor_id = auth.uid()
);

-- Corrigir pea_rai_comments
DROP POLICY IF EXISTS pea_rai_comments_select_policy ON pea_rai_comments;
CREATE POLICY pea_rai_comments_select_policy ON pea_rai_comments
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
  OR (pea_id IS NOT NULL AND user_is_pea_discipline_teacher(auth.uid(), pea_id))
  OR (rai_id IS NOT NULL AND user_is_rai_teacher(get_current_user_email(), rai_id))
);

DROP POLICY IF EXISTS pea_rai_comments_insert_policy ON pea_rai_comments;
CREATE POLICY pea_rai_comments_insert_policy ON pea_rai_comments
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
);

DROP POLICY IF EXISTS pea_rai_comments_update_policy ON pea_rai_comments;
CREATE POLICY pea_rai_comments_update_policy ON pea_rai_comments
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_id = auth.uid()
);

-- Corrigir peas
DROP POLICY IF EXISTS teachers_insert_own_peas ON peas;
CREATE POLICY teachers_insert_own_peas ON peas
FOR INSERT
TO authenticated
WITH CHECK (
  teacher_id = auth.uid()
  OR is_system_admin(auth.uid())
);

DROP POLICY IF EXISTS teachers_update_own_peas ON peas;
CREATE POLICY teachers_update_own_peas ON peas
FOR UPDATE
TO authenticated
USING (
  teacher_id = auth.uid()
  OR is_system_admin(auth.uid())
)
WITH CHECK (
  teacher_id = auth.uid()
  OR is_system_admin(auth.uid())
);

-- Corrigir pei_discipline_removal_log
DROP POLICY IF EXISTS authorized_users_insert_removal_log ON pei_discipline_removal_log;
CREATE POLICY authorized_users_insert_removal_log ON pei_discipline_removal_log
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = pei_discipline_removal_log.pei_id
      AND c.coordenador_id = auth.uid()
  )
);

-- Corrigir pei_modules
DROP POLICY IF EXISTS pei_modules_select_optimized ON pei_modules;
CREATE POLICY pei_modules_select_optimized ON pei_modules
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 FROM peis
    WHERE peis.id = pei_modules.pei_id
  )
);

-- Corrigir paee_authorization_requests
DROP POLICY IF EXISTS paee_authorization_select_policy ON paee_authorization_requests;
CREATE POLICY paee_authorization_select_policy ON paee_authorization_requests
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR requested_by = auth.uid()
  OR responded_by = auth.uid()
);

DROP POLICY IF EXISTS paee_authorization_insert_policy ON paee_authorization_requests;
CREATE POLICY paee_authorization_insert_policy ON paee_authorization_requests
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR requested_by = auth.uid()
);

DROP POLICY IF EXISTS paee_authorization_update_policy ON paee_authorization_requests;
CREATE POLICY paee_authorization_update_policy ON paee_authorization_requests
FOR UPDATE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR requested_by = auth.uid()
  OR responded_by = auth.uid()
  OR confirmed_by = auth.uid()
  OR cancelled_by = auth.uid()
);

DROP POLICY IF EXISTS paee_authorization_delete_policy ON paee_authorization_requests;
CREATE POLICY paee_authorization_delete_policy ON paee_authorization_requests
FOR DELETE
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR (requested_by = auth.uid() AND status = 'pending_authorization')
);

DROP POLICY IF EXISTS paee_authorization_requests_update ON paee_authorization_requests;
DROP POLICY IF EXISTS paee_authorization_requests_delete ON paee_authorization_requests;

-- Corrigir profiles
DROP POLICY IF EXISTS profiles_select_policy ON profiles;
CREATE POLICY profiles_select_policy ON profiles
FOR SELECT
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR user_belongs_to_group(auth.uid(), group_id)
);