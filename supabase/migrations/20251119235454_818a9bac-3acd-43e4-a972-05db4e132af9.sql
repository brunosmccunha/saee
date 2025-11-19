-- ========================================
-- CORREÇÃO CRÍTICA: EXPOSIÇÃO DA TABELA USERS
-- Remove política permissiva e implementa RLS granular
-- ========================================

-- REMOVER POLÍTICA PERMISSIVA ATUAL
DROP POLICY IF EXISTS "deny_anonymous_access" ON public.users;

-- ========================================
-- POLÍTICAS RLS GRANULARES PARA SELECT
-- ========================================

-- 1. Usuário pode ver apenas seus próprios dados
CREATE POLICY "users_view_own_data" 
ON public.users 
FOR SELECT 
TO authenticated
USING (id = auth.uid());

-- 2. Admins globais podem ver todos os usuários
CREATE POLICY "users_view_by_global_admins" 
ON public.users 
FOR SELECT 
TO authenticated
USING (is_system_admin(auth.uid()));

-- 3. Admins de grupo podem ver usuários do seu grupo
CREATE POLICY "users_view_by_group_admins" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = users.id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.group_id = p_target.group_id
      AND p_viewer.name IN ('Administradores', 'CLAI')
  )
);

-- 4. Coordenadores podem ver estudantes dos seus cursos
CREATE POLICY "users_view_by_coordinators" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = users.id
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND c.coordenador_id = auth.uid()
  )
);

-- 5. Professores podem ver estudantes das suas disciplinas
CREATE POLICY "users_view_by_teachers" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pa.student_id = users.id
      AND pea.teacher_id = auth.uid()
  )
);

-- 6. Responsáveis podem ver menores sob sua responsabilidade
CREATE POLICY "users_view_by_responsible" 
ON public.users 
FOR SELECT 
TO authenticated
USING (responsible_id = auth.uid());

-- 7. Menores podem ver seus responsáveis
CREATE POLICY "users_view_own_responsible" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  id IN (
    SELECT responsible_id 
    FROM users 
    WHERE id = auth.uid() 
      AND responsible_id IS NOT NULL
  )
);

-- ========================================
-- POLÍTICAS RLS PARA UPDATE
-- ========================================

-- UPDATE: Apenas admins e próprio usuário (campos limitados via app)
CREATE POLICY "users_update_own_or_admin" 
ON public.users 
FOR UPDATE 
TO authenticated
USING (
  id = auth.uid() 
  OR is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = users.id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.group_id = p_target.group_id
      AND p_viewer.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- POLÍTICAS RLS PARA DELETE
-- ========================================

-- DELETE: Apenas admins globais ou de grupo
CREATE POLICY "users_delete_by_admins" 
ON public.users 
FOR DELETE 
TO authenticated
USING (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = users.id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.group_id = p_target.group_id
      AND p_viewer.name IN ('Administradores', 'CLAI')
  )
);

-- ========================================
-- POLÍTICA RLS PARA INSERT
-- ========================================

-- INSERT: Apenas admins podem criar novos usuários
CREATE POLICY "users_insert_by_admins" 
ON public.users 
FOR INSERT 
TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
  )
);