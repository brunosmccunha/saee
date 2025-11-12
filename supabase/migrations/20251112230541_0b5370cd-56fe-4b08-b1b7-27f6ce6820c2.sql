-- ========================================
-- CORREÇÃO EMERGENCIAL: Remover dependência circular em users RLS
-- Data: 2025-11-12
-- Problema: users_select_policy usa is_system_admin(get_current_user_email())
--           que consulta a tabela users, criando loop infinito (erro 500)
-- Solução: Política com apenas auth.uid() e EXISTS diretos
-- ========================================

-- 1. Remover política circular problemática
DROP POLICY IF EXISTS "users_select_policy" ON users;

-- 2. Criar política segura sem dependências circulares
CREATE POLICY "users_select_safe" ON users
FOR SELECT
USING (
  -- Permite ver próprio usuário (auth.uid() direto, sem funções)
  id = auth.uid()
  
  -- OU é admin global (verificação direta, sem is_system_admin())
  OR EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  )
  
  -- OU é admin de grupo vendo usuário do mesmo grupo
  OR EXISTS (
    SELECT 1
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = users.id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = auth.uid()
      AND p_viewer.name IN ('Administrador', 'Administradores')
      AND p_viewer.group_id = p_target.group_id
  )
);