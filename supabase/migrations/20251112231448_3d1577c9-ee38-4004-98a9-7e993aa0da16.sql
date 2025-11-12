-- ========================================
-- ROLLBACK COMPLETO: Remove TODAS políticas recursivas
-- ========================================

-- 1️⃣ DISCIPLINES: Remover TODAS políticas
DROP POLICY IF EXISTS "Coordenadores podem ver disciplinas do curso" ON disciplines;
DROP POLICY IF EXISTS "Responsáveis podem ver disciplinas dos PEIs de menores" ON disciplines;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir disciplinas" ON disciplines;
DROP POLICY IF EXISTS "Usuários autorizados podem ver disciplinas" ON disciplines;
DROP POLICY IF EXISTS "disciplines_delete_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_insert_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_select_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_update_policy" ON disciplines;
DROP POLICY IF EXISTS "disciplines_temp_select" ON disciplines;

-- 2️⃣ PAEES: Remover TODAS políticas
DROP POLICY IF EXISTS "CLAI can manage paees in their group" ON paees;
DROP POLICY IF EXISTS "Coordenadores podem ver PAEEs do curso" ON paees;
DROP POLICY IF EXISTS "Group admins can manage their group paees" ON paees;
DROP POLICY IF EXISTS "Professores podem ver PAEEs" ON paees;
DROP POLICY IF EXISTS "Students can view their own paees" ON paees;
DROP POLICY IF EXISTS "paee_select_responsible" ON paees;
DROP POLICY IF EXISTS "paee_select_student" ON paees;
DROP POLICY IF EXISTS "paees_temp_select" ON paees;

-- 3️⃣ USER_PROFILES: Remover TODAS políticas
DROP POLICY IF EXISTS "user_profiles_modify_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_temp_select" ON user_profiles;

-- 4️⃣ PEIS: Remover TODAS políticas
DROP POLICY IF EXISTS "Coordenadores do curso podem ver PEIs do curso" ON peis;
DROP POLICY IF EXISTS "Permitir INSERT para usuarios autenticados" ON peis;
DROP POLICY IF EXISTS "Permitir visualização de PEIs autorizados" ON peis;
DROP POLICY IF EXISTS "peis_temp_select" ON peis;

-- 5️⃣ USERS: Remover TODAS políticas
DROP POLICY IF EXISTS "users_basic_select" ON users;
DROP POLICY IF EXISTS "users_own_data_only" ON users;
DROP POLICY IF EXISTS "users_insert_admin_only" ON users;
DROP POLICY IF EXISTS "users_update_admin_only" ON users;
DROP POLICY IF EXISTS "users_own_only" ON users;

-- ========================================
-- CRIAR POLÍTICAS TEMPORÁRIAS SEGURAS (SEM RECURSÃO)
-- ========================================

-- USERS: Apenas próprio registro
CREATE POLICY "users_own_only" ON users
FOR SELECT USING (id = auth.uid());

-- PAEES: Liberado temporariamente para usuários autenticados
CREATE POLICY "paees_temp_select" ON paees
FOR SELECT USING (auth.uid() IS NOT NULL);

-- USER_PROFILES: Liberado temporariamente
CREATE POLICY "user_profiles_temp_select" ON user_profiles
FOR SELECT USING (auth.uid() IS NOT NULL);

-- PEIS: Liberado temporariamente
CREATE POLICY "peis_temp_select" ON peis
FOR SELECT USING (auth.uid() IS NOT NULL);

-- DISCIPLINES: Liberado temporariamente
CREATE POLICY "disciplines_temp_select" ON disciplines
FOR SELECT USING (auth.uid() IS NOT NULL);