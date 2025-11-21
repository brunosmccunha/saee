-- Ajustar policies admins_geral_view_all_* para remover JOIN em profiles
-- e usar apenas is_administracao_geral_admin(auth.uid())/user_roles_cache

-- 1) profiles
DROP POLICY IF EXISTS admins_geral_view_all_profiles ON public.profiles;
CREATE POLICY admins_geral_view_all_profiles
ON public.profiles
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 2) courses
DROP POLICY IF EXISTS admins_geral_view_all_courses ON public.courses;
CREATE POLICY admins_geral_view_all_courses
ON public.courses
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 3) course_periods
DROP POLICY IF EXISTS admins_geral_view_all_course_periods ON public.course_periods;
CREATE POLICY admins_geral_view_all_course_periods
ON public.course_periods
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 4) course_disciplines
DROP POLICY IF EXISTS admins_geral_view_all_course_disciplines ON public.course_disciplines;
CREATE POLICY admins_geral_view_all_course_disciplines
ON public.course_disciplines
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 5) disciplines
DROP POLICY IF EXISTS admins_geral_view_all_disciplines ON public.disciplines;
CREATE POLICY admins_geral_view_all_disciplines
ON public.disciplines
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 6) groups
DROP POLICY IF EXISTS admins_geral_view_all_groups ON public.groups;
CREATE POLICY admins_geral_view_all_groups
ON public.groups
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 7) paees
DROP POLICY IF EXISTS admins_geral_view_all_paees ON public.paees;
CREATE POLICY admins_geral_view_all_paees
ON public.paees
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 8) peis
DROP POLICY IF EXISTS admins_geral_view_all_peis ON public.peis;
CREATE POLICY admins_geral_view_all_peis
ON public.peis
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 9) demands
DROP POLICY IF EXISTS admins_geral_view_all_demands ON public.demands;
CREATE POLICY admins_geral_view_all_demands
ON public.demands
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);

-- 10) permissions
DROP POLICY IF EXISTS admins_geral_view_all_permissions ON public.permissions;
CREATE POLICY admins_geral_view_all_permissions
ON public.permissions
FOR SELECT
USING (
  is_administracao_geral_admin(auth.uid())
);
