-- Criar policy otimizada com prefixo para execução prioritária
-- Isso garante que quando um usuário acessa seu próprio registro,
-- a verificação é feita PRIMEIRO sem avaliar policies complexas
CREATE POLICY "00_users_own_record_fast" ON users
  FOR SELECT
  USING (id = auth.uid());

-- Remover policy redundante para evitar duplicação
DROP POLICY IF EXISTS "users_see_own_record" ON users;