-- ========================================
-- ROLLBACK COMPLETO + POLÍTICAS SIMPLES
-- Remove TODAS as políticas problemáticas
-- Adiciona apenas auth.uid() DIRETO sem JOINs
-- ========================================

-- 1. REMOVER TODAS as políticas adicionadas que causam loop
DROP POLICY IF EXISTS "users_select_safe" ON users;
DROP POLICY IF EXISTS "courses_select_authenticated" ON courses;
DROP POLICY IF EXISTS "courses_modify_admin" ON courses;
DROP POLICY IF EXISTS "user_bonds_select_own_or_admin" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_modify_admin" ON user_bonds;
DROP POLICY IF EXISTS "rai_modules_select_authorized" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_modify_authorized" ON rai_modules;
DROP POLICY IF EXISTS "deadline_alerts_select_authorized" ON deadline_alerts;
DROP POLICY IF EXISTS "deadline_alerts_modify_system" ON deadline_alerts;
DROP POLICY IF EXISTS "paee_auth_history_select" ON paee_authorization_history;
DROP POLICY IF EXISTS "paee_auth_history_insert" ON paee_authorization_history;

-- 2. USERS - Política ULTRA SIMPLES (apenas own data)
CREATE POLICY "users_own_data_only" ON users
FOR SELECT
USING (id = auth.uid());

-- 3. Outras tabelas - SELECT para autenticados (temporário)
CREATE POLICY "courses_temp_select" ON courses FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "user_bonds_temp_select" ON user_bonds FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "rai_modules_temp_select" ON rai_modules FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "deadline_alerts_temp_select" ON deadline_alerts FOR SELECT USING (auth.uid() IS NOT NULL);
CREATE POLICY "paee_auth_history_temp_select" ON paee_authorization_history FOR SELECT USING (auth.uid() IS NOT NULL);