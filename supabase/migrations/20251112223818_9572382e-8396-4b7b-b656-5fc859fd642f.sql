-- POLÍTICAS RLS PARA PERMISSIONS + CONVERTER auth.jwt() PARA auth.uid()

-- 1. PERMISSIONS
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

-- 2. AUDIT_LOGS
DROP POLICY IF EXISTS "audit_logs_select_policy" ON audit_logs;
DROP POLICY IF EXISTS "Usuários podem ver seus próprios logs" ON audit_logs;
CREATE POLICY "audit_logs_select_policy" ON audit_logs FOR SELECT
USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid());

-- 3. DISCIPLINES (manter SELECT existentes, substituir admin policies)
DROP POLICY IF EXISTS "disciplines_insert_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_update_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_delete_policy" ON disciplines;
CREATE POLICY "disciplines_insert_policy" ON disciplines FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()));
CREATE POLICY "disciplines_update_policy" ON disciplines FOR UPDATE USING (is_system_admin(get_current_user_email()));
CREATE POLICY "disciplines_delete_policy" ON disciplines FOR DELETE USING (is_system_admin(get_current_user_email()));

-- 4. DOCUMENT_COMMENTS
DROP POLICY IF EXISTS "Usuários podem atualizar próprios comentários" ON document_comments;
DROP POLICY IF EXISTS "Usuários podem deletar próprios comentários" ON document_comments;
DROP POLICY IF EXISTS "Usuários podem inserir comentários" ON document_comments;

CREATE POLICY "document_comments_select_policy" ON document_comments FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR user_id = auth.uid()
  OR (document_type = 'pea' AND user_is_pea_discipline_teacher(auth.uid(), document_id))
  OR (document_type = 'pei' AND user_can_access_pei(get_current_user_email(), document_id))
  OR (document_type = 'rai' AND user_is_rai_teacher(get_current_user_email(), document_id))
);

CREATE POLICY "document_comments_insert_policy" ON document_comments FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR user_id = auth.uid());
CREATE POLICY "document_comments_update_policy" ON document_comments FOR UPDATE USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid());

-- 5. MODULE_EDIT_HISTORY
DROP POLICY IF EXISTS "module_edit_history_select_policy" ON module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_select_optimized" ON module_edit_history;
CREATE POLICY "module_edit_history_select_policy" ON module_edit_history FOR SELECT USING (is_system_admin(get_current_user_email()) OR editor_id = auth.uid());

-- 6. PAEE_AUTHORIZATION_REQUESTS
DROP POLICY IF EXISTS "Responsible can update their response" ON paee_authorization_requests;
DROP POLICY IF EXISTS "Responsible can view their requests" ON paee_authorization_requests;

CREATE POLICY "paee_authorization_select_policy" ON paee_authorization_requests FOR SELECT
USING (is_system_admin(get_current_user_email()) OR requested_by = auth.uid() OR responded_by = auth.uid());

CREATE POLICY "paee_authorization_insert_policy" ON paee_authorization_requests FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR requested_by = auth.uid());

-- 7. PAEE_MODULES (manter algumas, substituir outras)
DROP POLICY IF EXISTS "Autorizadores podem atualizar resposta no módulo 6" ON paee_modules;
DROP POLICY IF EXISTS "Autorizadores podem salvar resposta no módulo 6" ON paee_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PAEE" ON paee_modules;

CREATE POLICY "paee_modules_select_policy" ON paee_modules FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (SELECT 1 FROM paees p WHERE p.id = paee_modules.paee_id AND p.student_id = auth.uid())
  OR user_can_view_paee_by_teaching(get_current_user_email(), paee_id)
);

CREATE POLICY "paee_modules_modify_policy" ON paee_modules FOR ALL USING (is_system_admin(get_current_user_email()) OR user_can_view_paee_by_teaching(get_current_user_email(), paee_id));

-- 8. PEA_RAI_COMMENTS (sem document_type)
DROP POLICY IF EXISTS "Usuários podem atualizar próprios comentários" ON pea_rai_comments;
DROP POLICY IF EXISTS "Usuários podem deletar próprios comentários" ON pea_rai_comments;
DROP POLICY IF EXISTS "Usuários podem inserir comentários" ON pea_rai_comments;

CREATE POLICY "pea_rai_comments_select_policy" ON pea_rai_comments FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR user_id = auth.uid()
  OR (pea_id IS NOT NULL AND user_is_pea_discipline_teacher(auth.uid(), pea_id))
  OR (rai_id IS NOT NULL AND user_is_rai_teacher(get_current_user_email(), rai_id))
);

CREATE POLICY "pea_rai_comments_insert_policy" ON pea_rai_comments FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR user_id = auth.uid());
CREATE POLICY "pea_rai_comments_update_policy" ON pea_rai_comments FOR UPDATE USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid());

-- 9. PEI_MODULES
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar módulos PEI" ON pei_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem inserir módulos PEI" ON pei_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PEI" ON pei_modules;

CREATE POLICY "pei_modules_select_policy" ON pei_modules FOR SELECT USING (is_system_admin(get_current_user_email()) OR user_can_access_pei(get_current_user_email(), pei_id));
CREATE POLICY "pei_modules_insert_policy" ON pei_modules FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()) OR user_can_access_pei(get_current_user_email(), pei_id));
CREATE POLICY "pei_modules_update_policy" ON pei_modules FOR UPDATE USING (is_system_admin(get_current_user_email()) OR user_can_access_pei(get_current_user_email(), pei_id));

-- 10. USER_DISCIPLINES
DROP POLICY IF EXISTS "user_disciplines_select_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_insert_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_update_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_delete_policy" ON user_disciplines;

CREATE POLICY "user_disciplines_select_policy" ON user_disciplines FOR SELECT USING (is_system_admin(get_current_user_email()) OR user_id = auth.uid());
CREATE POLICY "user_disciplines_insert_policy" ON user_disciplines FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()));
CREATE POLICY "user_disciplines_update_policy" ON user_disciplines FOR UPDATE USING (is_system_admin(get_current_user_email()));
CREATE POLICY "user_disciplines_delete_policy" ON user_disciplines FOR DELETE USING (is_system_admin(get_current_user_email()));