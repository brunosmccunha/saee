-- Corrigir RLS de user_bonds para Administrador Geral
-- Problema: Política antiga bloqueia JOINs mesmo para admins globais

-- 1. Remover política antiga que causa problemas em JOINs
DROP POLICY IF EXISTS "Usuários podem ver seus próprios vínculos e admins veem tudo" ON user_bonds;

-- 2. Criar nova política com verificação de admin PRIMEIRO (antes de user_id)
CREATE POLICY "Usuários podem ver seus próprios vínculos e admins veem tudo"
ON user_bonds FOR SELECT
USING (
  -- ADMIN PRIMEIRO: Se é admin global, pode ver TODOS os vínculos
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  -- DEPOIS: Se não é admin, só pode ver seus próprios vínculos
  user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
);

-- 3. Adicionar política extra explícita para garantir acesso em JOINs
-- Isso garante que quando fazemos JOIN em queries complexas, o admin sempre tem acesso
CREATE POLICY "Admins globais veem todos os vínculos via JOINs"
ON user_bonds FOR SELECT
USING (is_system_admin((auth.jwt() ->> 'email'::text)));