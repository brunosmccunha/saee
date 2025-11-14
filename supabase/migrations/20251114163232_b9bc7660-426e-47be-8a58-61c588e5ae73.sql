-- Fase 2: Criar RPC simplificado para verificar se é admin de grupo
CREATE OR REPLACE FUNCTION public.check_is_group_admin()
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND (p.name = 'Administradores' OR p.name = 'CLAI')
  );
$$;