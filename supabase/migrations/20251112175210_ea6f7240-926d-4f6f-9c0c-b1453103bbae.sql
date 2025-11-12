-- ========================================
-- CORREÇÃO DE RECURSÃO INFINITA EM RLS - V2
-- Remove TODAS as políticas da tabela users e recria do zero
-- ========================================

-- 1. REMOVER TODAS AS POLÍTICAS DA TABELA users
DO $$
DECLARE
    pol record;
BEGIN
    FOR pol IN 
        SELECT policyname 
        FROM pg_policies 
        WHERE schemaname = 'public' AND tablename = 'users'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.users', pol.policyname);
    END LOOP;
END $$;

-- 2. CRIAR FUNÇÕES SECURITY DEFINER PARA EVITAR RECURSÃO

-- Função para verificar se usuário é admin global (sem recursão)
CREATE OR REPLACE FUNCTION public.user_is_global_admin(_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT has_role(_user_id, 'global_admin'::app_role);
$$;

-- Função para verificar se usuário é admin de grupo (sem recursão)
CREATE OR REPLACE FUNCTION public.user_is_group_admin(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT has_role_in_group(_user_id, 'group_admin'::app_role, _group_id);
$$;

-- Função para verificar se usuário pode gerenciar outro usuário (sem recursão)
CREATE OR REPLACE FUNCTION public.user_can_manage_user(_manager_id uuid, _target_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global pode gerenciar todos
    user_is_global_admin(_manager_id)
    OR
    -- Admin de grupo pode gerenciar usuários do mesmo grupo
    EXISTS (
      SELECT 1
      FROM user_roles ur1
      JOIN user_roles ur2 ON ur2.user_id = _target_user_id
      WHERE ur1.user_id = _manager_id
        AND ur1.role = 'group_admin'
        AND ur1.group_id = ur2.group_id
    );
$$;

-- 3. RECRIAR POLÍTICAS SEM RECURSÃO

-- Política 1: Usuário pode ver próprios dados (SEM RECURSÃO)
CREATE POLICY "users_view_own"
ON public.users
FOR SELECT
USING (id = auth.uid());

-- Política 2: Admin global pode ver todos os usuários
CREATE POLICY "users_view_by_global_admin"
ON public.users
FOR SELECT
USING (user_is_global_admin(auth.uid()));

-- Política 3: Admin de grupo pode ver usuários do grupo
CREATE POLICY "users_view_by_group_admin"
ON public.users
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM user_roles ur_target
    WHERE ur_target.user_id = users.id
      AND user_is_group_admin(auth.uid(), ur_target.group_id)
  )
);

-- Política 4: Coordenadores podem ver estudantes do curso
CREATE POLICY "users_view_students_by_coordinator"
ON public.users
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.coordenador_id = auth.uid()
      AND EXISTS (
        SELECT 1 
        FROM user_bonds ub
        WHERE ub.user_id = users.id
          AND ub.course_id = c.id
          AND ub.type = 'Estudante'
      )
  )
);

-- Política 5: Professores podem ver estudantes das disciplinas
CREATE POLICY "users_view_students_by_teacher"
ON public.users
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM user_disciplines ud
    JOIN pei_disciplines pd ON pd.discipline_id = ud.discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE ud.user_id = auth.uid()
      AND pa.student_id = users.id
      AND ud.active = true
  )
);

-- Política 6: Responsáveis podem ver dados de menores
CREATE POLICY "users_view_minors_by_guardian"
ON public.users
FOR SELECT
USING (
  responsible_id = auth.uid()
  AND birth_date IS NOT NULL
  AND EXTRACT(year FROM AGE(birth_date::timestamp with time zone)) < 18
);

-- Política 7: Admins podem inserir usuários
CREATE POLICY "users_insert_by_admin"
ON public.users
FOR INSERT
WITH CHECK (
  user_is_global_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM user_roles ur
    WHERE ur.user_id = auth.uid()
      AND ur.role = 'group_admin'
  )
);

-- Política 8: Usuário pode atualizar próprios dados limitados
CREATE POLICY "users_update_own"
ON public.users
FOR UPDATE
USING (id = auth.uid())
WITH CHECK (id = auth.uid());

-- Política 9: Admins podem atualizar usuários
CREATE POLICY "users_update_by_admin"
ON public.users
FOR UPDATE
USING (user_can_manage_user(auth.uid(), id))
WITH CHECK (user_can_manage_user(auth.uid(), id));

-- Política 10: Admins podem deletar usuários
CREATE POLICY "users_delete_by_admin"
ON public.users
FOR DELETE
USING (user_can_manage_user(auth.uid(), id));

-- 4. COMENTÁRIOS EXPLICATIVOS
COMMENT ON FUNCTION public.user_is_global_admin IS 'Verifica se usuário é admin global - SECURITY DEFINER para evitar recursão';
COMMENT ON FUNCTION public.user_is_group_admin IS 'Verifica se usuário é admin de grupo - SECURITY DEFINER para evitar recursão';
COMMENT ON FUNCTION public.user_can_manage_user IS 'Verifica se usuário pode gerenciar outro usuário - SECURITY DEFINER para evitar recursão';