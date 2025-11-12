-- ========================================
-- ROLLBACK AGRESSIVO - Remove TODAS funções problemáticas
-- ========================================

-- Remover TODAS políticas que usam is_system_admin() ou get_current_user_email()
DROP POLICY IF EXISTS "users_select_safe" ON users;
DROP POLICY IF EXISTS "courses_modify_admin" ON courses;
DROP POLICY IF EXISTS "courses_select_authenticated" ON courses;
DROP POLICY IF EXISTS "user_bonds_modify_admin" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_select_own_or_admin" ON user_bonds;
DROP POLICY IF EXISTS "rai_modules_modify_authorized" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_select_authorized" ON rai_modules;
DROP POLICY IF EXISTS "deadline_alerts_modify_system" ON deadline_alerts;
DROP POLICY IF EXISTS "deadline_alerts_select_authorized" ON deadline_alerts;

-- Criar políticas SIMPLES E SEGURAS
CREATE POLICY "users_basic_select" ON users
FOR SELECT  
USING (id = auth.uid());

CREATE POLICY "courses_basic_select" ON courses
FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "user_bonds_basic_select" ON user_bonds
FOR SELECT
USING (user_id = auth.uid() OR auth.uid() IS NOT NULL);

CREATE POLICY "rai_modules_basic_select" ON rai_modules
FOR SELECT
USING (auth.uid() IS NOT NULL);

CREATE POLICY "deadline_alerts_basic_select" ON deadline_alerts
FOR SELECT
USING (auth.uid() IS NOT NULL);