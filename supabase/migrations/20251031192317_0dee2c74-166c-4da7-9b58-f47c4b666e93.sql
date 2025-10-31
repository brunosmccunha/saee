-- Criar tabela para solicitações de recuperação de senha
CREATE TABLE IF NOT EXISTS password_recovery_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_identifier TEXT NOT NULL,
  requested_at TIMESTAMPTZ DEFAULT NOW(),
  status TEXT DEFAULT 'pending' CHECK (status IN ('pending', 'handled', 'rejected')),
  handled_by UUID REFERENCES users(id),
  handled_at TIMESTAMPTZ,
  notes TEXT
);

-- Enable RLS
ALTER TABLE password_recovery_requests ENABLE ROW LEVEL SECURITY;

-- Admins podem ver todas as solicitações
CREATE POLICY "Admins podem ver solicitações"
  ON password_recovery_requests
  FOR SELECT
  USING (is_system_admin((auth.jwt() ->> 'email'::text)));

-- Qualquer um pode criar solicitação
CREATE POLICY "Qualquer um pode criar solicitação"
  ON password_recovery_requests
  FOR INSERT
  WITH CHECK (true);

-- Admins podem atualizar solicitações
CREATE POLICY "Admins podem atualizar solicitações"
  ON password_recovery_requests
  FOR UPDATE
  USING (is_system_admin((auth.jwt() ->> 'email'::text)));