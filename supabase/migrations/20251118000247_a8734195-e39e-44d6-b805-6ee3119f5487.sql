-- Adicionar campos para arquivamento e controle de notificações
ALTER TABLE notifications 
ADD COLUMN archived BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN archived_at TIMESTAMP WITH TIME ZONE,
ADD COLUMN archived_by UUID REFERENCES users(id);

-- Criar índices para performance
CREATE INDEX idx_notifications_user_read_archived 
ON notifications(user_id, read, archived);

CREATE INDEX idx_notifications_created_at 
ON notifications(created_at DESC);

CREATE INDEX idx_notifications_archived 
ON notifications(archived) WHERE archived = false;

-- Comentários
COMMENT ON COLUMN notifications.archived IS 'Indica se a notificação foi arquivada manualmente ou automaticamente';
COMMENT ON COLUMN notifications.archived_at IS 'Data/hora do arquivamento';
COMMENT ON COLUMN notifications.archived_by IS 'Usuário que arquivou (NULL = automático)';