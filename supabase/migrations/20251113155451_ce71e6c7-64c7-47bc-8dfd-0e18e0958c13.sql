-- Permitir que usuários autenticados atualizem os campos de senha do próprio registro
-- Isso resolve o problema de loop infinito de redefinição de senha

CREATE POLICY "users_update_own_password_flag" 
ON public.users 
FOR UPDATE
TO authenticated
USING (auth.uid() = id)
WITH CHECK (auth.uid() = id);

-- Criar índice para otimizar lookup por email
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);

-- Comentário explicativo
COMMENT ON POLICY "users_update_own_password_flag" ON public.users IS 
'Permite que usuários autenticados atualizem force_password_change e last_password_reset do próprio registro';