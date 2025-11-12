-- Sincronização de IDs com email e identifier temporários
DROP FUNCTION IF EXISTS get_user_id_by_email(text) CASCADE;
CREATE OR REPLACE FUNCTION get_user_id_by_email(user_email text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT id FROM auth.users WHERE email = user_email LIMIT 1 $$;

DO $$
DECLARE v_auth_id uuid; v_old_id uuid; v_rec RECORD;
BEGIN
  SELECT id INTO v_auth_id FROM auth.users WHERE email = 'brunosmccunha@gmail.com';
  SELECT * INTO v_rec FROM users WHERE email = 'brunosmccunha@gmail.com';
  v_old_id := v_rec.id;
  
  IF v_auth_id IS NOT NULL AND v_old_id IS NOT NULL AND v_auth_id != v_old_id THEN
    -- 1. Criar novo usuário com dados temporários
    INSERT INTO users (id, name, email, type, identifier, birth_date, responsible_id, force_password_change, last_password_reset, created_at, default_role)
    SELECT v_auth_id, name, 'temp_'||id, type, 'temp_'||identifier, birth_date, responsible_id, force_password_change, last_password_reset, created_at, default_role
    FROM users WHERE id = v_old_id;
    
    -- 2. Atualizar FKs
    UPDATE user_profiles SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE user_bonds SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE user_disciplines SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE notifications SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE paees SET student_id = v_auth_id WHERE student_id = v_old_id;
    UPDATE paees SET created_by = v_auth_id WHERE created_by = v_old_id;
    UPDATE peis SET coordinator_id = v_auth_id WHERE coordinator_id = v_old_id;
    UPDATE peis SET created_by = v_auth_id WHERE created_by = v_old_id;
    UPDATE peas SET teacher_id = v_auth_id WHERE teacher_id = v_old_id;
    UPDATE peas SET created_by = v_auth_id WHERE created_by = v_old_id;
    UPDATE rais SET created_by = v_auth_id WHERE created_by = v_old_id;
    UPDATE paee_modules SET last_updated_by = v_auth_id WHERE last_updated_by = v_old_id;
    UPDATE pea_modules SET last_updated_by = v_auth_id WHERE last_updated_by = v_old_id;
    UPDATE pei_modules SET last_updated_by = v_auth_id WHERE last_updated_by = v_old_id;
    UPDATE rai_modules SET last_updated_by = v_auth_id WHERE last_updated_by = v_old_id;
    UPDATE document_comments SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE pea_rai_comments SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE courses SET coordenador_id = v_auth_id WHERE coordenador_id = v_old_id;
    UPDATE module_edit_history SET editor_id = v_auth_id WHERE editor_id = v_old_id;
    UPDATE paee_authorization_requests SET requested_by = v_auth_id WHERE requested_by = v_old_id;
    UPDATE paee_authorization_requests SET responded_by = v_auth_id WHERE responded_by = v_old_id;
    UPDATE paee_authorization_requests SET confirmed_by = v_auth_id WHERE confirmed_by = v_old_id;
    UPDATE paee_authorization_requests SET cancelled_by = v_auth_id WHERE cancelled_by = v_old_id;
    UPDATE paee_authorization_history SET authorized_by = v_auth_id WHERE authorized_by = v_old_id;
    UPDATE deadline_alerts SET responsavel_id = v_auth_id WHERE responsavel_id = v_old_id;
    UPDATE deadline_alerts SET coordenador_id = v_auth_id WHERE coordenador_id = v_old_id;
    UPDATE audit_logs SET user_id = v_auth_id WHERE user_id = v_old_id;
    UPDATE password_recovery_requests SET handled_by = v_auth_id WHERE handled_by = v_old_id;
    UPDATE users SET responsible_id = v_auth_id WHERE responsible_id = v_old_id;
    
    -- 3. Deletar antigo
    DELETE FROM users WHERE id = v_old_id;
    
    -- 4. Corrigir email e identifier
    UPDATE users SET email = v_rec.email, identifier = v_rec.identifier WHERE id = v_auth_id;
  END IF;
END $$;

DROP POLICY IF EXISTS "user_disciplines_select_policy" ON user_disciplines;
CREATE POLICY "user_disciplines_select_policy" ON user_disciplines FOR SELECT TO authenticated USING (is_global_admin(get_current_user_email()) OR user_id = get_user_id_by_email(get_current_user_email()));

DROP POLICY IF EXISTS "user_profiles_modify_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
CREATE POLICY "user_profiles_select_policy" ON user_profiles FOR SELECT TO authenticated USING (is_system_admin(get_current_user_email()) OR EXISTS (SELECT 1 FROM profiles p1, profiles p2, user_profiles up2 WHERE p1.id = user_profiles.profile_id AND up2.user_id = auth.uid() AND p2.id = up2.profile_id AND p1.group_id = p2.group_id));
CREATE POLICY "user_profiles_modify_policy" ON user_profiles FOR ALL TO authenticated USING (is_system_admin(get_current_user_email()) OR EXISTS (SELECT 1 FROM profiles p1, profiles p2, user_profiles up2 WHERE p1.id = user_profiles.profile_id AND up2.user_id = auth.uid() AND p2.id = up2.profile_id AND p2.name = 'Administradores' AND p1.group_id = p2.group_id));

DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_modify_policy" ON profiles;
CREATE POLICY "profiles_select_policy" ON profiles FOR SELECT TO authenticated USING (is_system_admin(get_current_user_email()) OR group_id IN (SELECT p.group_id FROM user_profiles up JOIN profiles p ON p.id = up.profile_id WHERE up.user_id = auth.uid()));
CREATE POLICY "profiles_modify_policy" ON profiles FOR ALL TO authenticated USING (is_system_admin(get_current_user_email()) OR EXISTS (SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id WHERE up.user_id = auth.uid() AND p.name = 'Administradores' AND p.group_id = profiles.group_id)) WITH CHECK (is_system_admin(get_current_user_email()) OR EXISTS (SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id WHERE up.user_id = auth.uid() AND p.name = 'Administradores' AND p.group_id = profiles.group_id));

DROP POLICY IF EXISTS "users_select_own_or_admin" ON users;
DROP POLICY IF EXISTS "users_insert_admin" ON users;
DROP POLICY IF EXISTS "users_update_admin" ON users;

CREATE OR REPLACE FUNCTION sync_user_ids_on_insert() RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$ BEGIN IF NEW.email IS NOT NULL THEN NEW.id := (SELECT id FROM auth.users WHERE email = NEW.email LIMIT 1); END IF; RETURN NEW; END; $$;
DROP TRIGGER IF EXISTS ensure_user_id_sync ON users;
CREATE TRIGGER ensure_user_id_sync BEFORE INSERT ON users FOR EACH ROW EXECUTE FUNCTION sync_user_ids_on_insert();

GRANT EXECUTE ON FUNCTION get_user_id_by_email(text) TO authenticated;
GRANT EXECUTE ON FUNCTION get_current_user_email() TO authenticated;