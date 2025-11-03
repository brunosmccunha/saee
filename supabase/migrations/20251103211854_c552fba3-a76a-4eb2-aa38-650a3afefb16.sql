-- Índice composto para buscar comentários por tipo e documento
CREATE INDEX IF NOT EXISTS idx_document_comments_lookup 
ON document_comments(document_type, document_id, created_at DESC);

-- Índice para joins com usuários (autor dos comentários)
CREATE INDEX IF NOT EXISTS idx_document_comments_user_id 
ON document_comments(user_id);

-- Índice composto para buscar histórico de edições por tipo e módulo
CREATE INDEX IF NOT EXISTS idx_module_edit_history_lookup 
ON module_edit_history(module_type, module_id, edited_at DESC);

-- Índice para joins com usuários (editores)
CREATE INDEX IF NOT EXISTS idx_module_edit_history_editor_id 
ON module_edit_history(editor_id);