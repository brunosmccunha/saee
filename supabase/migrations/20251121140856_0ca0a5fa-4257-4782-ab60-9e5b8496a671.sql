-- Remover policy recursiva em profiles que usa user_is_group_admin
DROP POLICY IF EXISTS group_admins_view_group_profiles ON profiles;