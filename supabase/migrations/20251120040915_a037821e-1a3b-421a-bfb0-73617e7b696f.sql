-- ==========================================
-- PASSO 1: Adicionar novos valores ao enum permission_type
-- Esta migration APENAS adiciona os tipos, sem usá-los
-- ==========================================

-- Adicionar novos tipos de permissão PEA
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'view_pea';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'add_pea';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'edit_pea';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'delete_pea';

-- Adicionar novos tipos de permissão RAI
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'view_rai';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'add_rai';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'edit_rai';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'delete_rai';

-- Adicionar novo tipo de menu disciplinas
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_disciplines';

-- Comentário informativo
COMMENT ON TYPE permission_type IS 
  'Tipos de permissão incluem: PEI, PAEE, PEA (add/edit/delete/view), RAI (add/edit/delete/view) e menus específicos';