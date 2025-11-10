-- Adicionar novos tipos de permissão PAEE ao enum
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'add_paee';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'edit_paee';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'delete_paee';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'view_paee';