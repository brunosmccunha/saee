-- ============================================================================
-- CORREÇÃO DEFINITIVA: is_system_admin() com UUID - Elimina JOIN com users
-- ============================================================================

-- 1. Manter get_current_user_email() pois outras políticas dependem dela
CREATE OR REPLACE FUNCTION public.get_current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email::text FROM auth.users WHERE id = auth.uid();
$$;

-- 2. Recriar is_system_admin() usando UUID ao invés de email
CREATE OR REPLACE FUNCTION public.is_system_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = _user_id
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  );
$$;

-- 3. Criar versão sobrecarregada com email para compatibilidade com código existente
CREATE OR REPLACE FUNCTION public.is_system_admin(user_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id uuid;
BEGIN
  -- Buscar user_id pelo email em auth.users
  SELECT id INTO _user_id 
  FROM auth.users 
  WHERE email = user_email;
  
  -- Se não encontrou, retornar false
  IF _user_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- Chamar versão com UUID
  RETURN is_system_admin(_user_id);
END;
$$;

-- 4. Atualizar can_view_user_bond() para usar UUID direto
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
  -- 2. Se é system admin (AGORA USA UUID DIRETO - SEM JOIN COM users)
  is_system_admin(_viewer_id)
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

-- 5. Atualizar can_view_group() para usar UUID direto
CREATE OR REPLACE FUNCTION public.can_view_group(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT is_system_admin(_user_id)  -- UUID direto - sem JOIN com users
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
  );
$$;