-- Criar tabela de solicitações de autorização
CREATE TABLE paee_authorization_requests (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  paee_id UUID NOT NULL REFERENCES paees(id) ON DELETE CASCADE,
  
  status TEXT NOT NULL DEFAULT 'pending_authorization',
  
  requested_by UUID NOT NULL REFERENCES users(id),
  requested_at TIMESTAMP DEFAULT NOW(),
  
  response TEXT,
  response_data JSONB,
  responded_by UUID REFERENCES users(id),
  responded_at TIMESTAMP,
  
  confirmed_by UUID REFERENCES users(id),
  confirmed_at TIMESTAMP,
  
  cancelled_by UUID REFERENCES users(id),
  cancelled_at TIMESTAMP,
  cancel_reason TEXT,
  
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX idx_paee_auth_requests_paee_id ON paee_authorization_requests(paee_id);
CREATE INDEX idx_paee_auth_requests_status ON paee_authorization_requests(status);

-- RLS Policies
ALTER TABLE paee_authorization_requests ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Admin can manage authorization requests"
ON paee_authorization_requests FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_authorization_requests.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'), p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'), p.group_id)
      )
  )
);

CREATE POLICY "Responsible can view their requests"
ON paee_authorization_requests FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    JOIN users s ON s.id = p.student_id
    JOIN users r ON r.id = s.responsible_id
    WHERE p.id = paee_authorization_requests.paee_id
      AND r.email = (auth.jwt() ->> 'email')
  )
  OR EXISTS (
    SELECT 1 FROM paees p
    JOIN users s ON s.id = p.student_id
    WHERE p.id = paee_authorization_requests.paee_id
      AND s.email = (auth.jwt() ->> 'email')
  )
);

CREATE POLICY "Responsible can update their response"
ON paee_authorization_requests FOR UPDATE
USING (
  responded_by = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
  AND status IN ('pending_authorization', 'authorization_draft')
);

-- Atualizar tabela paees
ALTER TABLE paees ALTER COLUMN authorization_status SET DEFAULT 'draft';
COMMENT ON COLUMN paees.authorization_status IS 'Estados: draft | pending_authorization | authorization_draft | authorized | denied | deactivated';