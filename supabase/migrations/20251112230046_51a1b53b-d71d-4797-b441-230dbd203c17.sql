-- ========================================
-- CORREÇÃO DEFINITIVA: Políticas RLS faltantes
-- Adiciona políticas para courses, user_bonds, rai_modules, deadline_alerts, paee_authorization_history
-- Corrige política de users para expandir visibilidade
-- ========================================

-- 1. COURSES - Permitir visualização para usuários autenticados
CREATE POLICY "courses_select_authenticated" ON courses
FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "courses_modify_admin" ON courses
FOR ALL
USING (is_system_admin(get_current_user_email()))
WITH CHECK (is_system_admin(get_current_user_email()));

-- 2. USER_BONDS - Permitir visualização e gerenciamento
CREATE POLICY "user_bonds_select_own_or_admin" ON user_bonds
FOR SELECT
USING (
  user_id = auth.uid() 
  OR is_system_admin(get_current_user_email())
);

CREATE POLICY "user_bonds_modify_admin" ON user_bonds
FOR ALL
USING (is_system_admin(get_current_user_email()))
WITH CHECK (is_system_admin(get_current_user_email()));

-- 3. RAI_MODULES - Permitir para professores e admins
CREATE POLICY "rai_modules_select_authorized" ON rai_modules
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM rais r
    JOIN peas p ON p.id = r.pea_id
    WHERE r.id = rai_modules.rai_id
    AND p.teacher_id = auth.uid()
  )
);

CREATE POLICY "rai_modules_modify_authorized" ON rai_modules
FOR ALL
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM rais r
    JOIN peas p ON p.id = r.pea_id
    WHERE r.id = rai_modules.rai_id
    AND p.teacher_id = auth.uid()
  )
)
WITH CHECK (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM rais r
    JOIN peas p ON p.id = r.pea_id
    WHERE r.id = rai_modules.rai_id
    AND p.teacher_id = auth.uid()
  )
);

-- 4. DEADLINE_ALERTS - Permitir para responsáveis, coordenadores e admins
CREATE POLICY "deadline_alerts_select_authorized" ON deadline_alerts
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR responsavel_id = auth.uid()
  OR coordenador_id = auth.uid()
);

CREATE POLICY "deadline_alerts_modify_system" ON deadline_alerts
FOR ALL
USING (is_system_admin(get_current_user_email()))
WITH CHECK (is_system_admin(get_current_user_email()));

-- 5. PAEE_AUTHORIZATION_HISTORY - Permitir visualização autorizada
CREATE POLICY "paee_auth_history_select" ON paee_authorization_history
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR authorized_by = auth.uid()
  OR EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_authorization_history.paee_id
    AND (p.student_id = auth.uid() OR p.created_by = auth.uid())
  )
);

CREATE POLICY "paee_auth_history_insert" ON paee_authorization_history
FOR INSERT
WITH CHECK (auth.uid() IS NOT NULL);

-- 6. USERS - Expandir visibilidade (manter segurança)
DROP POLICY IF EXISTS "users_can_view_own_data" ON users;

CREATE POLICY "users_select_policy" ON users
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR id = auth.uid()
  -- Usuários podem ver outros usuários do mesmo grupo
  OR EXISTS (
    SELECT 1 FROM user_profiles up1
    JOIN user_profiles up2 ON up1.profile_id = up2.profile_id
    JOIN profiles p ON p.id = up1.profile_id
    WHERE up1.user_id = auth.uid()
    AND up2.user_id = users.id
  )
);