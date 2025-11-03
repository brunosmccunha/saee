-- Índices para otimizar queries de edição de RAI
-- Estes índices melhoram significativamente a performance das queries
-- que buscam dados relacionados em PEAs, PEI Disciplines e histórico de edições

-- Índice para melhorar JOIN entre peas e pei_disciplines
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON peas(pei_discipline_id);

-- Índice para melhorar JOIN entre pei_disciplines e peis
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);

-- Índice composto para melhorar lookup de histórico de edições por tipo e módulo
CREATE INDEX IF NOT EXISTS idx_module_edit_history_module_lookup 
  ON module_edit_history(module_type, module_id);

-- Índice para melhorar performance de lookup de users por email (usado em RLS)
CREATE INDEX IF NOT EXISTS idx_users_email ON users(email);