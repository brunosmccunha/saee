-- ========================================
-- PLANO DE CORREÇÃO COMPLETO DE SEGURANÇA V3
-- Implementação de user_roles com RLS sem recursão
-- CORREÇÃO: Cast adequado para NULL::UUID
-- ========================================

-- ========================================
-- FASE 1: Criar Infraestrutura de Roles
-- ========================================

-- 1.1. Criar ENUM de Roles
DO $$ BEGIN
  CREATE TYPE public.app_role AS ENUM (
    'global_admin',
    'group_admin', 
    'coordinator',
    'teacher',
    'student',
    'guardian'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- 1.2. Criar Tabela user_roles
CREATE TABLE IF NOT EXISTS public.user_roles (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES auth.users(id) ON DELETE CASCADE NOT NULL,
  role app_role NOT NULL,
  group_id UUID REFERENCES public.groups(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id, role, group_id)
);

CREATE INDEX IF NOT EXISTS idx_user_roles_user_id ON public.user_roles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_role ON public.user_roles(role);
CREATE INDEX IF NOT EXISTS idx_user_roles_group_id ON public.user_roles(group_id);
CREATE INDEX IF NOT EXISTS idx_user_roles_user_role ON public.user_roles(user_id, role);

ALTER TABLE public.user_roles ENABLE ROW LEVEL SECURITY;

-- 1.3. Criar Funções SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.has_role(_user_id UUID, _role app_role)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
  )
$$;

CREATE OR REPLACE FUNCTION public.has_role_in_group(_user_id UUID, _role app_role, _group_id UUID)
RETURNS BOOLEAN
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM public.user_roles
    WHERE user_id = _user_id
      AND role = _role
      AND (group_id = _group_id OR role = 'global_admin')
  )
$$;

CREATE OR REPLACE FUNCTION public.get_user_group_ids(_user_id UUID)
RETURNS TABLE(group_id UUID)
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT DISTINCT group_id
  FROM public.user_roles
  WHERE user_id = _user_id
    AND group_id IS NOT NULL
$$;

-- 1.4. Popular user_roles (COM PROTEÇÃO + FIX: NULL::UUID)
INSERT INTO public.user_roles (user_id, role, group_id)
SELECT DISTINCT u.id, 'global_admin'::app_role, g.id
FROM users u
JOIN auth.users au ON au.id = u.id
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
JOIN groups g ON g.id = p.group_id
WHERE p.name IN ('Administrador', 'Administradores')
  AND g.name = 'Administração Geral'
ON CONFLICT DO NOTHING;

INSERT INTO public.user_roles (user_id, role, group_id)
SELECT DISTINCT u.id, 'group_admin'::app_role, p.group_id
FROM users u
JOIN auth.users au ON au.id = u.id
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
WHERE p.name IN ('Administrador', 'Administradores', 'CLAI')
  AND NOT EXISTS (
    SELECT 1 FROM groups WHERE id = p.group_id AND name = 'Administração Geral'
  )
ON CONFLICT DO NOTHING;

INSERT INTO public.user_roles (user_id, role, group_id)
SELECT DISTINCT u.id, 'coordinator'::app_role, p.group_id
FROM users u
JOIN auth.users au ON au.id = u.id
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
WHERE p.name IN ('Coordenadores', 'Coordenadores de Cursos')
ON CONFLICT DO NOTHING;

INSERT INTO public.user_roles (user_id, role, group_id)
SELECT DISTINCT u.id, 'teacher'::app_role, p.group_id
FROM users u
JOIN auth.users au ON au.id = u.id
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
WHERE p.name = 'Professores'
ON CONFLICT DO NOTHING;

INSERT INTO public.user_roles (user_id, role, group_id)
SELECT DISTINCT u.id, 'student'::app_role, p.group_id
FROM users u
JOIN auth.users au ON au.id = u.id
JOIN user_profiles up ON up.user_id = u.id
JOIN profiles p ON p.id = up.profile_id
WHERE p.name IN ('Estudante', 'Estudantes')
ON CONFLICT DO NOTHING;

-- ✅ FIX: NULL::UUID para responsáveis
INSERT INTO public.user_roles (user_id, role, group_id)
SELECT DISTINCT u.id, 'guardian'::app_role, NULL::UUID
FROM users u
JOIN auth.users au ON au.id = u.id
WHERE u.type = 'Responsável'
ON CONFLICT DO NOTHING;

-- ========================================
-- FASE 2: RLS em user_roles
-- ========================================

DROP POLICY IF EXISTS "user_roles_view_own" ON public.user_roles;
DROP POLICY IF EXISTS "user_roles_view_by_global_admin" ON public.user_roles;
DROP POLICY IF EXISTS "user_roles_view_by_group_admin" ON public.user_roles;
DROP POLICY IF EXISTS "user_roles_manage_by_admins" ON public.user_roles;

CREATE POLICY "user_roles_view_own" ON public.user_roles FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "user_roles_view_by_global_admin" ON public.user_roles FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'global_admin'));

CREATE POLICY "user_roles_view_by_group_admin" ON public.user_roles FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'group_admin'
      AND ur.group_id = user_roles.group_id
  )
);

CREATE POLICY "user_roles_manage_by_admins" ON public.user_roles FOR ALL TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'group_admin'
      AND ur.group_id = user_roles.group_id
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'group_admin'
      AND ur.group_id = user_roles.group_id
  )
);

-- ========================================
-- FASE 3: RLS em users
-- ========================================

DROP POLICY IF EXISTS "Users are viewable by everyone" ON public.users;
DROP POLICY IF EXISTS "Users can update their own data" ON public.users;
DROP POLICY IF EXISTS "Anyone can insert users" ON public.users;
DROP POLICY IF EXISTS "users_view_own" ON public.users;
DROP POLICY IF EXISTS "users_view_by_global_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_coordinator" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_teacher" ON public.users;
DROP POLICY IF EXISTS "users_view_minors_by_guardian" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;
DROP POLICY IF EXISTS "users_update_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_insert_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_delete_by_admin" ON public.users;

CREATE POLICY "users_view_own" ON public.users FOR SELECT TO authenticated
USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "users_view_by_global_admin" ON public.users FOR SELECT TO authenticated
USING (public.has_role(auth.uid(), 'global_admin'));

CREATE POLICY "users_view_by_group_admin" ON public.users FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM public.user_roles ur_viewer
    JOIN public.user_roles ur_target ON ur_target.user_id = users.id
    WHERE ur_viewer.user_id = auth.uid()
      AND ur_viewer.role = 'group_admin'
      AND ur_viewer.group_id = ur_target.group_id
  )
);

CREATE POLICY "users_view_students_by_coordinator" ON public.users FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'coordinator')
  AND users.type = 'Estudante'
  AND EXISTS (
    SELECT 1 FROM courses c WHERE c.coordenador_id = auth.uid()
      AND EXISTS (SELECT 1 FROM user_bonds ub WHERE ub.user_id = users.id AND ub.course_id = c.id AND ub.active = true)
  )
);

CREATE POLICY "users_view_students_by_teacher" ON public.users FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'teacher')
  AND users.type = 'Estudante'
  AND EXISTS (
    SELECT 1 FROM user_disciplines ud
    JOIN pei_disciplines pd ON pd.discipline_id = ud.discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE ud.user_id = auth.uid() AND pa.student_id = users.id AND ud.active = true
  )
);

CREATE POLICY "users_view_minors_by_guardian" ON public.users FOR SELECT TO authenticated
USING (
  users.responsible_id = auth.uid()
  AND users.birth_date IS NOT NULL
  AND EXTRACT(year FROM age(users.birth_date::timestamp with time zone)) < 18
);

CREATE POLICY "users_update_own" ON public.users FOR UPDATE TO authenticated
USING (email = (SELECT email FROM auth.users WHERE id = auth.uid()))
WITH CHECK (email = (SELECT email FROM auth.users WHERE id = auth.uid()));

CREATE POLICY "users_update_by_admin" ON public.users FOR UPDATE TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur_viewer
    JOIN public.user_roles ur_target ON ur_target.user_id = users.id
    WHERE ur_viewer.user_id = auth.uid()
      AND ur_viewer.role = 'group_admin'
      AND ur_viewer.group_id = ur_target.group_id
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur_viewer
    JOIN public.user_roles ur_target ON ur_target.user_id = users.id
    WHERE ur_viewer.user_id = auth.uid()
      AND ur_viewer.role = 'group_admin'
      AND ur_viewer.group_id = ur_target.group_id
  )
);

CREATE POLICY "users_insert_by_admin" ON public.users FOR INSERT TO authenticated
WITH CHECK (
  public.has_role(auth.uid(), 'global_admin')
  OR public.has_role(auth.uid(), 'group_admin')
);

CREATE POLICY "users_delete_by_admin" ON public.users FOR DELETE TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM public.user_roles ur_viewer
    JOIN public.user_roles ur_target ON ur_target.user_id = users.id
    WHERE ur_viewer.user_id = auth.uid()
      AND ur_viewer.role = 'group_admin'
      AND ur_viewer.group_id = ur_target.group_id
  )
);

-- ========================================
-- FASE 4: RLS em groups, profiles, permissions, user_profiles
-- ========================================

-- 4.1. groups
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.groups;
DROP POLICY IF EXISTS "Grupos são visíveis para todos" ON public.groups;
DROP POLICY IF EXISTS "Qualquer um pode atualizar grupos" ON public.groups;
DROP POLICY IF EXISTS "Qualquer um pode deletar grupos" ON public.groups;
DROP POLICY IF EXISTS "Qualquer um pode inserir grupos" ON public.groups;
DROP POLICY IF EXISTS "groups_view_own_or_admin" ON public.groups;
DROP POLICY IF EXISTS "groups_insert_global_admin" ON public.groups;
DROP POLICY IF EXISTS "groups_update_admin" ON public.groups;
DROP POLICY IF EXISTS "groups_delete_global_admin" ON public.groups;

CREATE POLICY "groups_view_own_or_admin" ON public.groups FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR id IN (SELECT group_id FROM public.get_user_group_ids(auth.uid()))
);

CREATE POLICY "groups_insert_global_admin" ON public.groups FOR INSERT TO authenticated
WITH CHECK (public.has_role(auth.uid(), 'global_admin'));

CREATE POLICY "groups_update_admin" ON public.groups FOR UPDATE TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR public.has_role_in_group(auth.uid(), 'group_admin', id)
)
WITH CHECK (
  public.has_role(auth.uid(), 'global_admin')
  OR public.has_role_in_group(auth.uid(), 'group_admin', id)
);

CREATE POLICY "groups_delete_global_admin" ON public.groups FOR DELETE TO authenticated
USING (public.has_role(auth.uid(), 'global_admin') AND NOT is_protected);

-- 4.2. profiles
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Perfis são visíveis para todos" ON public.profiles;
DROP POLICY IF EXISTS "Qualquer um pode atualizar perfis" ON public.profiles;
DROP POLICY IF EXISTS "Qualquer um pode deletar perfis" ON public.profiles;
DROP POLICY IF EXISTS "Qualquer um pode inserir perfis" ON public.profiles;
DROP POLICY IF EXISTS "profiles_view_own_group_or_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_manage_by_admin" ON public.profiles;

CREATE POLICY "profiles_view_own_group_or_admin" ON public.profiles FOR SELECT TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR group_id IN (SELECT group_id FROM public.get_user_group_ids(auth.uid()))
);

CREATE POLICY "profiles_manage_by_admin" ON public.profiles FOR ALL TO authenticated
USING (
  (NOT is_system_profile OR public.has_role(auth.uid(), 'global_admin'))
  AND (
    public.has_role(auth.uid(), 'global_admin')
    OR public.has_role_in_group(auth.uid(), 'group_admin', group_id)
  )
)
WITH CHECK (
  (NOT is_system_profile OR public.has_role(auth.uid(), 'global_admin'))
  AND (
    public.has_role(auth.uid(), 'global_admin')
    OR public.has_role_in_group(auth.uid(), 'group_admin', group_id)
  )
);

-- 4.3. permissions
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.permissions;
DROP POLICY IF EXISTS "Permissões são visíveis para todos" ON public.permissions;
DROP POLICY IF EXISTS "Qualquer um pode atualizar permissões" ON public.permissions;
DROP POLICY IF EXISTS "Qualquer um pode deletar permissões" ON public.permissions;
DROP POLICY IF EXISTS "Qualquer um pode inserir permissões" ON public.permissions;
DROP POLICY IF EXISTS "permissions_view_own_group" ON public.permissions;
DROP POLICY IF EXISTS "permissions_manage_by_admin" ON public.permissions;

CREATE POLICY "permissions_view_own_group" ON public.permissions FOR SELECT TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        public.has_role(auth.uid(), 'global_admin')
        OR p.group_id IN (SELECT group_id FROM public.get_user_group_ids(auth.uid()))
      )
  )
);

CREATE POLICY "permissions_manage_by_admin" ON public.permissions FOR ALL TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        public.has_role(auth.uid(), 'global_admin')
        OR public.has_role_in_group(auth.uid(), 'group_admin', p.group_id)
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        public.has_role(auth.uid(), 'global_admin')
        OR public.has_role_in_group(auth.uid(), 'group_admin', p.group_id)
      )
  )
);

-- 4.4. user_profiles
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.user_profiles;
DROP POLICY IF EXISTS "User profiles são visíveis para todos" ON public.user_profiles;
DROP POLICY IF EXISTS "Qualquer um pode atualizar user profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Qualquer um pode deletar user profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "Qualquer um pode inserir user profiles" ON public.user_profiles;
DROP POLICY IF EXISTS "user_profiles_view_own_or_admin" ON public.user_profiles;
DROP POLICY IF EXISTS "user_profiles_manage_by_admin" ON public.user_profiles;

CREATE POLICY "user_profiles_view_own_or_admin" ON public.user_profiles FOR SELECT TO authenticated
USING (
  user_id = auth.uid()
  OR public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND public.has_role_in_group(auth.uid(), 'group_admin', p.group_id)
  )
);

CREATE POLICY "user_profiles_manage_by_admin" ON public.user_profiles FOR ALL TO authenticated
USING (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND public.has_role_in_group(auth.uid(), 'group_admin', p.group_id)
  )
)
WITH CHECK (
  public.has_role(auth.uid(), 'global_admin')
  OR EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND public.has_role_in_group(auth.uid(), 'group_admin', p.group_id)
  )
);

-- ========================================
-- FASE 5: Corrigir Problemas Secundários
-- ========================================

REVOKE ALL ON public.deadline_alerts_enriched FROM anon, authenticated;
REVOKE ALL ON public.rai_full_data FROM anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_deadline_alerts_for_user()
RETURNS SETOF deadline_alerts_enriched
LANGUAGE SQL
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT * FROM deadline_alerts_enriched
  WHERE responsavel_id = auth.uid()
     OR coordenador_id = auth.uid()
     OR public.has_role(auth.uid(), 'global_admin');
$$;

-- ========================================
-- FASE 6: Triggers de Sincronização
-- ========================================

CREATE OR REPLACE FUNCTION public.sync_user_roles_from_profiles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_name TEXT;
  v_group_id UUID;
  v_role app_role;
  v_group_name TEXT;
BEGIN
  SELECT p.name, p.group_id, g.name INTO v_profile_name, v_group_id, v_group_name
  FROM profiles p
  LEFT JOIN groups g ON g.id = p.group_id
  WHERE p.id = NEW.profile_id;
  
  v_role := CASE 
    WHEN v_profile_name IN ('Administrador', 'Administradores') THEN
      CASE WHEN v_group_name = 'Administração Geral'
      THEN 'global_admin'::app_role ELSE 'group_admin'::app_role END
    WHEN v_profile_name IN ('CLAI') THEN 'group_admin'::app_role
    WHEN v_profile_name IN ('Coordenadores', 'Coordenadores de Cursos') THEN 'coordinator'::app_role
    WHEN v_profile_name = 'Professores' THEN 'teacher'::app_role
    WHEN v_profile_name IN ('Estudante', 'Estudantes') THEN 'student'::app_role
    ELSE NULL
  END;
  
  IF v_role IS NOT NULL THEN
    INSERT INTO user_roles (user_id, role, group_id)
    VALUES (NEW.user_id, v_role, v_group_id)
    ON CONFLICT (user_id, role, group_id) DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS sync_roles_on_profile_assignment ON user_profiles;
CREATE TRIGGER sync_roles_on_profile_assignment
AFTER INSERT ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION sync_user_roles_from_profiles();

CREATE OR REPLACE FUNCTION public.cleanup_user_roles_on_profile_removal()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  DELETE FROM user_roles ur
  WHERE ur.user_id = OLD.user_id
    AND NOT EXISTS (SELECT 1 FROM user_profiles up WHERE up.user_id = OLD.user_id);
  RETURN OLD;
END;
$$;

DROP TRIGGER IF EXISTS cleanup_roles_on_profile_removal ON user_profiles;
CREATE TRIGGER cleanup_roles_on_profile_removal
AFTER DELETE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION cleanup_user_roles_on_profile_removal();