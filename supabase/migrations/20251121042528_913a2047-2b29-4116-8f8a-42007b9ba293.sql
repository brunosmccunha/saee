-- ========================================
-- CORREÇÃO EMERGENCIAL: RECURSÃO INFINITA RLS (v2)
-- Data: 2025-01-21
-- Estratégia: DROP CASCADE + Recriar todas as políticas
-- ========================================

-- FASE 1: REMOVER FUNÇÃO PROBLEMÁTICA E TODAS AS DEPENDÊNCIAS
DROP FUNCTION IF EXISTS public.is_system_admin(uuid) CASCADE;

-- FASE 2: CRIAR HELPER SEGURA
CREATE OR REPLACE FUNCTION public.get_current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email::text FROM auth.users WHERE id = auth.uid();
$$;

-- FASE 3: RECRIAR TODAS AS POLÍTICAS (usando get_current_user_email)
-- 
-- TABELA: users
CREATE POLICY "users_view_by_system_admin" ON public.users
FOR SELECT USING (is_system_admin(get_current_user_email()));

CREATE POLICY "users_update_own_or_admin" ON public.users
FOR UPDATE USING (
  id = auth.uid() OR is_system_admin(get_current_user_email())
);

CREATE POLICY "users_delete_by_admins" ON public.users
FOR DELETE USING (is_system_admin(get_current_user_email()));

CREATE POLICY "users_insert_by_admins" ON public.users
FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()));

-- TABELA: activation_codes
CREATE POLICY "only_admins_view_activation_codes" ON public.activation_codes
FOR SELECT USING (is_system_admin(get_current_user_email()));

CREATE POLICY "admins_insert_activation_codes" ON public.activation_codes
FOR INSERT WITH CHECK (is_system_admin(get_current_user_email()));

CREATE POLICY "admins_update_activation_codes" ON public.activation_codes
FOR UPDATE USING (is_system_admin(get_current_user_email()));

CREATE POLICY "admins_delete_unused_codes" ON public.activation_codes
FOR DELETE USING (is_system_admin(get_current_user_email()));

-- TABELA: activation_attempts
CREATE POLICY "admin_view_activation_attempts" ON public.activation_attempts
FOR SELECT USING (is_system_admin(get_current_user_email()));

-- TABELA: courses
CREATE POLICY "courses_select" ON public.courses
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR 
  is_administracao_geral_member()
);

CREATE POLICY "teachers_view_assigned_courses_secure" ON public.courses
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  coordenador_id = auth.uid()
);

-- TABELA: course_disciplines
CREATE POLICY "course_disciplines_select_policy" ON public.course_disciplines
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR 
  is_administracao_geral_member()
);

CREATE POLICY "course_disciplines_insert_policy" ON public.course_disciplines
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR 
  is_administracao_geral_member()
);

CREATE POLICY "course_disciplines_update_policy" ON public.course_disciplines
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR 
  is_administracao_geral_member()
);

CREATE POLICY "course_disciplines_delete_policy" ON public.course_disciplines
FOR DELETE USING (
  is_system_admin(get_current_user_email()) OR 
  is_administracao_geral_member()
);

-- TABELA: deadline_alerts
CREATE POLICY "Admins sistema veem todos alertas" ON public.deadline_alerts
FOR SELECT USING (is_system_admin(get_current_user_email()));

CREATE POLICY "users_view_relevant_deadline_alerts" ON public.deadline_alerts
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  responsavel_id = auth.uid() OR
  coordenador_id = auth.uid()
);

-- TABELA: demands
CREATE POLICY "demands_select" ON public.demands
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  created_by = auth.uid() OR
  assigned_to = auth.uid()
);

CREATE POLICY "demands_insert" ON public.demands
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR
  created_by = auth.uid()
);

CREATE POLICY "demands_update" ON public.demands
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR
  created_by = auth.uid() OR
  assigned_to = auth.uid()
);

CREATE POLICY "demands_delete" ON public.demands
FOR DELETE USING (is_system_admin(get_current_user_email()));

-- TABELA: disciplines
CREATE POLICY "group_admins_view_all_disciplines" ON public.disciplines
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  is_administracao_geral_member()
);

-- TABELA: document_comments
CREATE POLICY "document_comments_insert_policy" ON public.document_comments
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

CREATE POLICY "document_comments_update_policy" ON public.document_comments
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

-- TABELA: groups
CREATE POLICY "groups_modify_policy" ON public.groups
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR
  is_administracao_geral_member()
);

CREATE POLICY "groups_delete_protected_policy" ON public.groups
FOR DELETE USING (
  is_system_admin(get_current_user_email()) OR
  (is_administracao_geral_member() AND NOT is_protected)
);

-- TABELA: module_edit_history
CREATE POLICY "module_edit_history_select_policy" ON public.module_edit_history
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  editor_id = auth.uid()
);

-- TABELA: paee_access_log
CREATE POLICY "System admins view access logs" ON public.paee_access_log
FOR SELECT USING (is_system_admin(get_current_user_email()));

-- TABELA: paee_authorization_history
CREATE POLICY "unified_auth_history_view" ON public.paee_authorization_history
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  authorized_by = auth.uid()
);

-- TABELA: paee_authorization_requests
CREATE POLICY "paee_authorization_select_policy" ON public.paee_authorization_requests
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  requested_by = auth.uid() OR
  responded_by = auth.uid()
);

CREATE POLICY "paee_authorization_insert_policy" ON public.paee_authorization_requests
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR
  requested_by = auth.uid()
);

CREATE POLICY "paee_authorization_update_policy" ON public.paee_authorization_requests
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR
  requested_by = auth.uid()
);

CREATE POLICY "paee_authorization_delete_policy" ON public.paee_authorization_requests
FOR DELETE USING (is_system_admin(get_current_user_email()));

-- TABELA: paee_modules
CREATE POLICY "unified_paee_modules_access" ON public.paee_modules
FOR ALL USING (
  is_system_admin(get_current_user_email()) OR
  user_can_access_paee(paee_id)
);

-- TABELA: paees
CREATE POLICY "paees_select" ON public.paees
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  user_can_view_paee(id)
);

CREATE POLICY "unified_paees_update" ON public.paees
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR
  user_can_view_paee(id)
);

CREATE POLICY "unified_paees_delete" ON public.paees
FOR DELETE USING (is_system_admin(get_current_user_email()));

-- TABELA: pea_rai_comments
CREATE POLICY "pea_rai_comments_select_policy" ON public.pea_rai_comments
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

CREATE POLICY "pea_rai_comments_insert_policy" ON public.pea_rai_comments
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

CREATE POLICY "pea_rai_comments_update_policy" ON public.pea_rai_comments
FOR UPDATE USING (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

-- TABELA: pei_discipline_removal_log
CREATE POLICY "authorized_users_insert_removal_log" ON public.pei_discipline_removal_log
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR
  removed_by = auth.uid()
);

-- TABELA: pei_modules
CREATE POLICY "pei_modules_delete" ON public.pei_modules
FOR DELETE USING (is_system_admin(get_current_user_email()));

-- TABELA: peis
CREATE POLICY "peis_select" ON public.peis
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  coordinator_id = auth.uid()
);

CREATE POLICY "unified_peis_insert" ON public.peis
FOR INSERT WITH CHECK (
  is_system_admin(get_current_user_email()) OR
  coordinator_id = auth.uid()
);

-- TABELA: performance_logs
CREATE POLICY "admins_view_performance_logs" ON public.performance_logs
FOR SELECT USING (is_system_admin(get_current_user_email()));

-- TABELA: profiles
CREATE POLICY "profiles_select_policy" ON public.profiles
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  EXISTS (
    SELECT 1 FROM user_profiles up
    WHERE up.profile_id = id AND up.user_id = auth.uid()
  )
);

-- TABELA: rai_modules
CREATE POLICY "Admins acesso total aos módulos RAI" ON public.rai_modules
FOR ALL USING (is_system_admin(get_current_user_email()));

-- TABELA: user_bonds
CREATE POLICY "admins_view_all_bonds" ON public.user_bonds
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

CREATE POLICY "admins_manage_all_bonds" ON public.user_bonds
FOR ALL USING (
  is_system_admin(get_current_user_email()) OR
  user_id = auth.uid()
);

-- ========================================
-- VALIDAÇÃO FINAL
-- ========================================
-- ✅ Todas as políticas recriadas usando get_current_user_email()
-- ✅ Não há mais recursão em is_system_admin
-- ✅ Sistema deve voltar a funcionar normalmente
-- ========================================