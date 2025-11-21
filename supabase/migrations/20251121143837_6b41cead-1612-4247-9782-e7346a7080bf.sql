-- ============================================================================
-- CORREÇÃO DEFINITIVA: Remover recursão em RLS usando UUID em vez de email
-- ============================================================================

-- 1. CORRIGIR POLICIES DE users PARA USAR UUID
-- ============================================================================

DROP POLICY IF EXISTS admins_geral_delete_users ON public.users;
DROP POLICY IF EXISTS admins_geral_insert_users ON public.users;
DROP POLICY IF EXISTS admins_geral_update_users ON public.users;

CREATE POLICY admins_geral_delete_users
ON public.users
FOR DELETE
USING (is_administracao_geral_admin(auth.uid()));

CREATE POLICY admins_geral_insert_users
ON public.users
FOR INSERT
WITH CHECK (is_administracao_geral_admin(auth.uid()));

CREATE POLICY admins_geral_update_users
ON public.users
FOR UPDATE
USING (is_administracao_geral_admin(auth.uid()))
WITH CHECK (is_administracao_geral_admin(auth.uid()));


-- 2. CORRIGIR POLICIES DE user_bonds PARA USAR UUID
-- ============================================================================

DROP POLICY IF EXISTS group_admins_manage_group_bonds ON public.user_bonds;
DROP POLICY IF EXISTS user_bonds_select ON public.user_bonds;

-- Policy principal de gerenciamento (admins de grupo + próprio usuário + admin geral)
CREATE POLICY group_admins_manage_group_bonds
ON public.user_bonds
AS RESTRICTIVE
FOR ALL
USING (
  -- admin de grupo gerencia bonds dos usuários do grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = user_bonds.user_id
    WHERE
      up.user_id = auth.uid()
      AND p.name = ANY (ARRAY['Administrador','Administradores'])
      AND p.group_id IN (
        SELECT p2.group_id
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = u.id
      )
  )
  OR user_id = auth.uid()
  OR is_administracao_geral_admin(auth.uid())
)
WITH CHECK (
  -- mesmo critério no WITH CHECK
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = user_bonds.user_id
    WHERE
      up.user_id = auth.uid()
      AND p.name = ANY (ARRAY['Administrador','Administradores'])
      AND p.group_id IN (
        SELECT p2.group_id
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = u.id
      )
  )
  OR user_id = auth.uid()
  OR is_administracao_geral_admin(auth.uid())
);

-- Policy de SELECT explícita
CREATE POLICY user_bonds_select
ON public.user_bonds
FOR SELECT
USING (
  user_id = auth.uid()
  OR is_administracao_geral_admin(auth.uid())
  OR (
    course_id IS NOT NULL AND EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = user_bonds.course_id
        AND c.coordenador_id = auth.uid()
    )
  )
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = user_bonds.user_id
    WHERE
      up.user_id = auth.uid()
      AND p.name = ANY(ARRAY['Administrador','Administradores','CLAI'])
      AND p.group_id IN (
        SELECT p2.group_id
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = u.id
      )
  )
);


-- 3. CORRIGIR POLICIES DE user_profiles PARA USAR UUID
-- ============================================================================

DROP POLICY IF EXISTS admins_geral_view_all_user_profiles ON public.user_profiles;

CREATE POLICY admins_geral_view_all_user_profiles
ON public.user_profiles
FOR SELECT
USING (is_administracao_geral_admin(auth.uid()));


-- 4. REFATORAR FUNÇÃO can_view_group PARA USAR UUID
-- ============================================================================

CREATE OR REPLACE FUNCTION public.can_view_group(_group_id uuid, _user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin geral vê todos os grupos (versão UUID)
    is_administracao_geral_admin(_user_id)
  OR
    -- Admin de grupo específico
    user_is_group_admin(_user_id, _group_id)
  OR
    -- Usuário é membro do grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = _user_id
        AND p.group_id = _group_id
    )
$$;