-- ========================================
-- CORREÇÃO: Eliminar Recursão Infinita em user_profiles e profiles
-- Cria funções Security Definer e recria políticas RLS
-- ========================================

-- 1. Criar função auxiliar: user_is_group_admin
-- Verifica se usuário é admin de um grupo SEM ativar RLS
CREATE OR REPLACE FUNCTION user_is_group_admin(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
      AND p.name = 'Administradores'
  );
$$;

-- 2. Criar função auxiliar: user_belongs_to_group
-- Verifica se usuário pertence a um grupo SEM ativar RLS
CREATE OR REPLACE FUNCTION user_belongs_to_group(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
  );
$$;

-- 3. Recriar políticas de profiles (SEM recursão)
DROP POLICY IF EXISTS "profiles_select_policy" ON profiles;
DROP POLICY IF EXISTS "profiles_modify_policy" ON profiles;

-- SELECT: Ver profiles do próprio grupo ou ser admin global
CREATE POLICY "profiles_select_policy" ON profiles
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR user_belongs_to_group(auth.uid(), group_id)
);

-- MODIFY: Ser admin do grupo ou admin global
CREATE POLICY "profiles_modify_policy" ON profiles
FOR ALL
USING (
  is_system_admin(get_current_user_email())
  OR user_is_group_admin(auth.uid(), group_id)
);

-- 4. Recriar políticas de user_profiles (SEM recursão)
DROP POLICY IF EXISTS "user_profiles_select_policy" ON user_profiles;
DROP POLICY IF EXISTS "user_profiles_modify_policy" ON user_profiles;

-- SELECT: Ver user_profiles do próprio grupo ou ser admin global
CREATE POLICY "user_profiles_select_policy" ON user_profiles
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND user_belongs_to_group(auth.uid(), p.group_id)
  )
);

-- MODIFY: Ser admin do grupo ou admin global
CREATE POLICY "user_profiles_modify_policy" ON user_profiles
FOR ALL
USING (
  is_system_admin(get_current_user_email())
  OR EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND user_is_group_admin(auth.uid(), p.group_id)
  )
);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Elimina recursão infinita em user_profiles/profiles
-- ✅ Resolve erros 500 no login e navegação
-- ✅ Mantém segurança (apenas admins gerenciam grupos)
-- ✅ Usuários veem apenas dados do próprio grupo
-- ========================================