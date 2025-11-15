-- ============================================================================
-- CORREÇÃO FINAL: Funções RLS sem acesso direto a auth.users
-- ============================================================================

-- 1. Criar/garantir função get_current_user_email()
CREATE OR REPLACE FUNCTION public.get_current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email::text FROM auth.users WHERE id = auth.uid();
$$;

-- 2. Corrigir can_view_user_bond() - sem acesso direto a auth.users
CREATE OR REPLACE FUNCTION public.can_view_user_bond(_bond_user_id uuid, _viewer_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- 1. Se é o próprio usuário
  SELECT _bond_user_id = _viewer_id
  OR
  -- 2. Se é system admin (is_system_admin já busca email internamente)
  is_system_admin(get_current_user_email())
  OR
  -- 3. Se é admin do mesmo grupo (Administradores ou CLAI)
  EXISTS (
    SELECT 1
    FROM user_profiles up1
    JOIN profiles p1 ON p1.id = up1.profile_id
    WHERE up1.user_id = _viewer_id
      AND p1.name IN ('Administradores', 'CLAI')
      AND p1.group_id IN (
        SELECT p2.group_id
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = _bond_user_id
      )
  );
$$;

-- 3. Corrigir can_view_group() - sem acesso direto a auth.users
CREATE OR REPLACE FUNCTION public.can_view_group(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
  );
$$;