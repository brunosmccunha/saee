-- ROLLBACK DE EMERGÊNCIA: Remover políticas v2_* que causam recursão infinita

-- Remover todas as políticas v2_users_* da tabela users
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