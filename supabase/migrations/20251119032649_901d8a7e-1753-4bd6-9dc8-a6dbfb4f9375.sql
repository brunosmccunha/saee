-- Ativar RLS na tabela activation_attempts
ALTER TABLE activation_attempts ENABLE ROW LEVEL SECURITY;

-- Política: Apenas admins do sistema podem visualizar tentativas de ativação
CREATE POLICY "admin_view_activation_attempts" 
ON activation_attempts FOR SELECT
USING (
  is_system_admin(auth.uid())
);

-- Política: Bloquear todas as modificações manuais
-- (Inserções ocorrem apenas via função validate_activation_code_secure com SECURITY DEFINER)
CREATE POLICY "block_manual_modifications" 
ON activation_attempts FOR ALL
USING (false)
WITH CHECK (false);