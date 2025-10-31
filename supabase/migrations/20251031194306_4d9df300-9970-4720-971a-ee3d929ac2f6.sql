-- Função para verificar se o admin atual pode gerenciar o usuário alvo
CREATE OR REPLACE FUNCTION public.can_manage_user(target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    -- Admins globais podem gerenciar todos
    is_system_admin((auth.jwt() ->> 'email'::text))
    OR
    -- Admins de grupo podem gerenciar usuários que têm perfil no mesmo grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN users admin_user ON admin_user.email = (auth.jwt() ->> 'email'::text)
      JOIN user_profiles up_admin ON up_admin.user_id = admin_user.id
      JOIN profiles p_admin ON p_admin.id = up_admin.profile_id
      WHERE up.user_id = target_user_id
        AND p.group_id = p_admin.group_id
        AND p_admin.name = 'Administradores'
    )
$$;