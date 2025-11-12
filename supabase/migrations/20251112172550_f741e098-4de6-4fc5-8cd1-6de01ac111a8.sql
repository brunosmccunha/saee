-- ============================================================================
-- FASE 1: LIMPAR E RECRIAR POLÍTICAS RLS PARA TABELA users
-- ============================================================================

-- ETAPA 1: Remover políticas v2_ existentes (se houver)
DROP POLICY IF EXISTS "v2_users_view_own_data" ON public.users;
DROP POLICY IF EXISTS "v2_users_view_by_global_admins" ON public.users;
DROP POLICY IF EXISTS "v2_users_view_by_group_admins" ON public.users;
DROP POLICY IF EXISTS "v2_users_view_students_by_coordinators" ON public.users;
DROP POLICY IF EXISTS "v2_users_view_students_by_teachers" ON public.users;
DROP POLICY IF EXISTS "v2_users_view_minors_by_responsible" ON public.users;
DROP POLICY IF EXISTS "v2_users_view_teachers_same_course" ON public.users;
DROP POLICY IF EXISTS "v2_users_update_own_data" ON public.users;
DROP POLICY IF EXISTS "v2_users_update_by_admins" ON public.users;
DROP POLICY IF EXISTS "v2_users_insert_by_admins" ON public.users;
DROP POLICY IF EXISTS "v2_users_delete_by_admins" ON public.users;
DROP POLICY IF EXISTS "v2_users_delete_by_authorized_admins" ON public.users;

-- ETAPA 2: Remover e recriar função get_user_minor_students
DROP FUNCTION IF EXISTS public.get_user_minor_students(uuid) CASCADE;

CREATE OR REPLACE FUNCTION public.get_user_minor_students(responsible_user_id uuid)
RETURNS TABLE(student_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT id as student_id FROM users
  WHERE responsible_id = responsible_user_id
    AND birth_date IS NOT NULL
    AND EXTRACT(YEAR FROM AGE(birth_date::timestamp with time zone)) < 18;
$$;

-- ETAPA 3: Recriar política de paees que foi removida pelo CASCADE
DROP POLICY IF EXISTS "Responsável vê PAEEs de menores (sem recursão)" ON public.paees;

CREATE POLICY "Responsável vê PAEEs de menores (sem recursão)"
ON public.paees FOR SELECT TO authenticated
USING (
  student_id IN (SELECT student_id FROM get_user_minor_students(get_current_user_id()))
);

-- ETAPA 4: Criar políticas RLS granulares para users
CREATE POLICY "v2_users_view_own_data" ON public.users FOR SELECT TO authenticated
USING (email = (auth.jwt() ->> 'email'));

CREATE POLICY "v2_users_view_by_global_admins" ON public.users FOR SELECT TO authenticated
USING (is_global_admin((auth.jwt() ->> 'email')));

CREATE POLICY "v2_users_view_by_group_admins" ON public.users FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = users.id AND is_group_admin((auth.jwt() ->> 'email'), p.group_id)
));

CREATE POLICY "v2_users_view_students_by_coordinators" ON public.users FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM courses c JOIN peis pei ON pei.course_id = c.id
  JOIN paees pa ON pa.id = pei.paee_id JOIN users coord ON coord.id = c.coordenador_id
  WHERE pa.student_id = users.id AND coord.email = (auth.jwt() ->> 'email')
));

CREATE POLICY "v2_users_view_students_by_teachers" ON public.users FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM user_disciplines ud JOIN pei_disciplines pd ON pd.discipline_id = ud.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id JOIN paees pa ON pa.id = pei.paee_id
  JOIN users teacher ON teacher.id = ud.user_id
  WHERE pa.student_id = users.id AND ud.active = true AND teacher.email = (auth.jwt() ->> 'email')
));

CREATE POLICY "v2_users_view_minors_by_responsible" ON public.users FOR SELECT TO authenticated
USING (users.id IN (SELECT student_id FROM get_user_minor_students(get_current_user_id())));

CREATE POLICY "v2_users_view_teachers_same_course" ON public.users FOR SELECT TO authenticated
USING (EXISTS (
  SELECT 1 FROM user_disciplines ub1 JOIN user_disciplines ub2 ON ub1.discipline_id = ub2.discipline_id
  JOIN course_disciplines cd ON cd.discipline_id = ub1.discipline_id JOIN users teacher1 ON teacher1.id = ub1.user_id
  WHERE ub2.user_id = users.id AND ub1.active = true AND ub2.active = true 
    AND teacher1.email = (auth.jwt() ->> 'email')
));

CREATE POLICY "v2_users_update_own_data" ON public.users FOR UPDATE TO authenticated
USING (email = (auth.jwt() ->> 'email'))
WITH CHECK (email = (auth.jwt() ->> 'email'));

CREATE POLICY "v2_users_update_by_admins" ON public.users FOR UPDATE TO authenticated
USING (is_global_admin((auth.jwt() ->> 'email')) OR EXISTS (
  SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = users.id AND is_group_admin((auth.jwt() ->> 'email'), p.group_id)
));

CREATE POLICY "v2_users_insert_by_admins" ON public.users FOR INSERT TO authenticated
WITH CHECK (is_global_admin((auth.jwt() ->> 'email')) OR 
  is_group_admin((auth.jwt() ->> 'email'), get_user_group_id((auth.jwt() ->> 'email'))));

CREATE POLICY "v2_users_delete_by_admins" ON public.users FOR DELETE TO authenticated
USING (
  is_global_admin((auth.jwt() ->> 'email')) OR
  EXISTS (
    SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = users.id AND is_group_admin((auth.jwt() ->> 'email'), p.group_id)
  )
);

-- ETAPA 5: Criar índices para performance (se não existirem)
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_responsible_id ON public.users(responsible_id);
CREATE INDEX IF NOT EXISTS idx_users_birth_date ON public.users(birth_date);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_profile_id ON public.user_profiles(profile_id);
CREATE INDEX IF NOT EXISTS idx_profiles_group_id ON public.profiles(group_id);
CREATE INDEX IF NOT EXISTS idx_profiles_name ON public.profiles(name);