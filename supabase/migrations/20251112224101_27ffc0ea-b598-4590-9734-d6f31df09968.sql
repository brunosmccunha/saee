-- CRIAR POLÍTICAS RLS PARA PERMISSIONS E CONVERTER auth.jwt() PARA auth.uid()

-- DROP E RECRIAR POLÍTICAS PARA PERMISSIONS
DROP POLICY IF EXISTS "permissions_select_policy" ON permissions;
DROP POLICY IF EXISTS "permissions_modify_policy" ON permissions;

CREATE POLICY "permissions_select_policy" ON permissions FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM profiles p1, profiles p2, user_profiles up2
    WHERE p1.id = permissions.profile_id
      AND up2.user_id = auth.uid()
      AND p2.id = up2.profile_id
      AND p2.name = 'Administradores'
      AND p1.group_id = p2.group_id
  )
);

CREATE POLICY "permissions_modify_policy" ON permissions FOR ALL
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM profiles p1, profiles p2, user_profiles up2
    WHERE p1.id = permissions.profile_id
      AND up2.user_id = auth.uid()
      AND p2.id = up2.profile_id
      AND p2.name = 'Administradores'
      AND p1.group_id = p2.group_id
  )
);

-- CONVERTER POLÍTICAS EXISTENTES
DROP POLICY IF EXISTS "audit_logs_select_policy" ON audit_logs;
CREATE POLICY "audit_logs_select_policy" ON audit_logs FOR SELECT USING (is_system_admin(get_current_user_email()));

DROP POLICY IF EXISTS "disciplines_select_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_insert_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_update_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_delete_policy" ON disciplines;
CREATE POLICY "disciplines_select_policy" ON disciplines FOR SELECT USING (is_system_admin(get_current_user_email()) OR EXISTS (SELECT 1 FROM user_disciplines ud WHERE ud.discipline_id = disciplines.id AND ud.user_id = auth.uid() AND ud.active = true));
CREATE POLICY "disciplines_insert_policy" ON disciplines FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()));
CREATE POLICY "disciplines_update_policy" ON disciplines FOR UPDATE USING (is_system_admin(get_current_user_email()));
CREATE POLICY "disciplines_delete_policy" ON disciplines FOR DELETE USING (is_system_admin(get_current_user_email()));

DROP POLICY IF EXISTS "module_edit_history_select_policy" ON module_edit_history;
CREATE POLICY "module_edit_history_select_policy" ON module_edit_history FOR SELECT USING (is_system_admin(get_current_user_email()) OR editor_id = auth.uid());

DROP POLICY IF EXISTS "paee_authorization_select_policy" ON paee_authorization_requests;
DROP POLICY IF EXISTS "paee_authorization_insert_policy" ON paee_authorization_requests;
CREATE POLICY "paee_authorization_select_policy" ON paee_authorization_requests FOR SELECT USING (is_system_admin(get_current_user_email()) OR requested_by = auth.uid() OR responded_by = auth.uid());
CREATE POLICY "paee_authorization_insert_policy" ON paee_authorization_requests FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR requested_by = auth.uid());

DROP POLICY IF EXISTS "paee_modules_select_policy" ON paee_modules;
DROP POLICY IF EXISTS "paee_modules_modify_policy" ON paee_modules;
CREATE POLICY "paee_modules_select_policy" ON paee_modules FOR SELECT USING (is_system_admin(get_current_user_email()) OR EXISTS (SELECT 1 FROM paees p WHERE p.id = paee_modules.paee_id AND p.student_id = auth.uid()) OR user_can_view_paee_by_teaching(get_current_user_email(), paee_id));
CREATE POLICY "paee_modules_modify_policy" ON paee_modules FOR ALL USING (is_system_admin(get_current_user_email()) OR user_can_view_paee_by_teaching(get_current_user_email(), paee_id));

DROP POLICY IF EXISTS "pea_rai_comments_select_policy" ON pea_rai_comments;
DROP POLICY IF EXISTS "pea_rai_comments_insert_policy" ON pea_rai_comments;
DROP POLICY IF EXISTS "pea_rai_comments_update_policy" ON pea_rai_comments;
CREATE POLICY "pea_rai_comments_select_policy" ON pea_rai_comments FOR SELECT USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid() OR (pea_id IS NOT NULL AND user_is_pea_discipline_teacher(auth.uid(), pea_id)) OR (rai_id IS NOT NULL AND user_is_rai_teacher(get_current_user_email(), rai_id)));
CREATE POLICY "pea_rai_comments_insert_policy" ON pea_rai_comments FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR user_id = auth.uid());
CREATE POLICY "pea_rai_comments_update_policy" ON pea_rai_comments FOR UPDATE USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid());

DROP POLICY IF EXISTS "pei_modules_select_policy" ON pei_modules;
DROP POLICY IF EXISTS "pei_modules_insert_policy" ON pei_modules;
DROP POLICY IF EXISTS "pei_modules_update_policy" ON pei_modules;
CREATE POLICY "pei_modules_select_policy" ON pei_modules FOR SELECT USING (is_system_admin(get_current_user_email()) OR user_can_access_pei(get_current_user_email(), pei_id));
CREATE POLICY "pei_modules_insert_policy" ON pei_modules FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR user_can_access_pei(get_current_user_email(), pei_id));
CREATE POLICY "pei_modules_update_policy" ON pei_modules FOR UPDATE USING (is_system_admin(get_current_user_email()) OR user_can_access_pei(get_current_user_email(), pei_id));

DROP POLICY IF EXISTS "user_disciplines_select_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_insert_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_update_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_delete_policy" ON user_disciplines;
CREATE POLICY "user_disciplines_select_policy" ON user_disciplines FOR SELECT USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid());
CREATE POLICY "user_disciplines_insert_policy" ON user_disciplines FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()));
CREATE POLICY "user_disciplines_update_policy" ON user_disciplines FOR UPDATE USING (is_system_admin(get_current_user_email()));
CREATE POLICY "user_disciplines_delete_policy" ON user_disciplines FOR DELETE USING (is_system_admin(get_current_user_email()));