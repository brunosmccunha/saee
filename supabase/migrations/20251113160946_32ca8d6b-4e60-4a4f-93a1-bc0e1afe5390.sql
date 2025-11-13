-- Corrigir RLS policy users_see_own_record para permitir role authenticated
-- Problema: policy estava configurada para 'public' mas sessão após login é 'authenticated'

-- Remover policy antiga que só permite 'public'
DROP POLICY IF EXISTS users_see_own_record ON users;

-- Recriar policy permitindo 'authenticated' (usuários logados podem ver apenas seus próprios dados)
CREATE POLICY users_see_own_record ON users
  FOR SELECT
  TO authenticated
  USING (id = auth.uid());