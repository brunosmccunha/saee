-- ========================================
-- SOLUÇÃO SEGURA: Permitir Admin de Grupo e CLAI verem usuários do mesmo grupo
-- Data: 2025-11-23
-- Objetivo: Permitir visualização de disciplinas e docentes no dialog de estrutura
-- ========================================

-- Política SEGURA: Só usa user_profiles + profiles (SEM user_bonds ou courses)
-- Evita recursão infinita ao não fazer JOIN com tabelas que referenciam users
CREATE POLICY "group_admins_view_group_users_safe"
ON users
FOR SELECT
TO authenticated
USING (
  -- Verifica se o usuário autenticado é Admin ou CLAI
  EXISTS (
    SELECT 1
    FROM user_profiles up_auth
    JOIN profiles p_auth ON p_auth.id = up_auth.profile_id
    WHERE up_auth.user_id = auth.uid()
      AND p_auth.name IN ('Administradores', 'CLAI')
      -- E o usuário target pertence ao mesmo grupo
      AND EXISTS (
        SELECT 1
        FROM user_profiles up_target
        JOIN profiles p_target ON p_target.id = up_target.profile_id
        WHERE up_target.user_id = users.id
          AND p_target.group_id = p_auth.group_id
      )
  )
);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Alysson (Admin JP): Vê docentes e disciplinas de cursos JP
-- ✅ Jacqueline (CLAI JP): Vê docentes e disciplinas de cursos JP
-- ❌ JP NÃO vê usuários de CG (isolamento mantido)
-- ✅ Bruno (Admin Geral): Sem regressões
-- ✅ Coordenadores: Sem regressões
-- ✅ SEM RECURSÃO: Política não usa user_bonds ou courses
-- ========================================