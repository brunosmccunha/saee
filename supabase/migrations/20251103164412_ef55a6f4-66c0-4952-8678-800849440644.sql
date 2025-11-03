-- FASE 1: Criar tabela unificada de comentários para todos os documentos
CREATE TABLE IF NOT EXISTS document_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  document_type TEXT NOT NULL CHECK (document_type IN ('paee', 'pei', 'pea', 'rai')),
  document_id UUID NOT NULL,
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  comment TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índice para buscar comentários por tipo e ID do documento
CREATE INDEX IF NOT EXISTS idx_document_comments_lookup 
ON document_comments(document_type, document_id, created_at DESC);

-- Índice para buscar comentários por usuário
CREATE INDEX IF NOT EXISTS idx_document_comments_user 
ON document_comments(user_id, created_at DESC);

-- RLS para document_comments
ALTER TABLE document_comments ENABLE ROW LEVEL SECURITY;

-- Política para visualizar comentários (grupos podem ver comentários dos seus documentos)
CREATE POLICY "Usuários do grupo podem ver comentários"
ON document_comments FOR SELECT
USING (
  -- Para PAEE
  (document_type = 'paee' AND EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = document_comments.document_id
    AND (
      pa.group_id = get_user_group_id((auth.jwt() ->> 'email'::text))
      OR is_system_admin((auth.jwt() ->> 'email'::text))
    )
  ))
  OR
  -- Para PEI
  (document_type = 'pei' AND EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = document_comments.document_id
    AND (
      pa.group_id = get_user_group_id((auth.jwt() ->> 'email'::text))
      OR is_system_admin((auth.jwt() ->> 'email'::text))
      OR user_is_course_coordinator((SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)), pei.course_id)
    )
  ))
  OR
  -- Para PEA
  (document_type = 'pea' AND EXISTS (
    SELECT 1 FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE p.id = document_comments.document_id
    AND (
      p.teacher_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
      OR pa.group_id = get_user_group_id((auth.jwt() ->> 'email'::text))
      OR is_system_admin((auth.jwt() ->> 'email'::text))
    )
  ))
  OR
  -- Para RAI
  (document_type = 'rai' AND EXISTS (
    SELECT 1 FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE r.id = document_comments.document_id
    AND (
      p.teacher_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
      OR pa.group_id = get_user_group_id((auth.jwt() ->> 'email'::text))
      OR is_system_admin((auth.jwt() ->> 'email'::text))
    )
  ))
);

-- Política para inserir comentários
CREATE POLICY "Usuários podem inserir comentários"
ON document_comments FOR INSERT
WITH CHECK (
  user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
);

-- Política para atualizar próprios comentários
CREATE POLICY "Usuários podem atualizar próprios comentários"
ON document_comments FOR UPDATE
USING (user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)))
WITH CHECK (user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)));

-- Política para deletar próprios comentários
CREATE POLICY "Usuários podem deletar próprios comentários"
ON document_comments FOR DELETE
USING (user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)));

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_document_comments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_update_document_comments_updated_at
BEFORE UPDATE ON document_comments
FOR EACH ROW
EXECUTE FUNCTION update_document_comments_updated_at();

-- FASE 2: Criar tabela de notificações
CREATE TABLE IF NOT EXISTS notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type TEXT NOT NULL,
  title TEXT NOT NULL,
  message TEXT NOT NULL,
  document_type TEXT CHECK (document_type IN ('paee', 'pei', 'pea', 'rai')),
  document_id UUID,
  comment_id UUID REFERENCES document_comments(id) ON DELETE CASCADE,
  read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Índices para notificações
CREATE INDEX IF NOT EXISTS idx_notifications_user 
ON notifications(user_id, read, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_notifications_document
ON notifications(document_type, document_id);

-- RLS para notifications
ALTER TABLE notifications ENABLE ROW LEVEL SECURITY;

-- Política para visualizar próprias notificações
CREATE POLICY "Usuários podem ver suas próprias notificações"
ON notifications FOR SELECT
USING (user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)));

-- Política para atualizar próprias notificações (marcar como lida)
CREATE POLICY "Usuários podem atualizar suas próprias notificações"
ON notifications FOR UPDATE
USING (user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)))
WITH CHECK (user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)));

-- Sistema pode inserir notificações
CREATE POLICY "Sistema pode inserir notificações"
ON notifications FOR INSERT
WITH CHECK (true);

-- Função para criar notificações quando um comentário é adicionado
CREATE OR REPLACE FUNCTION notify_comment_added()
RETURNS TRIGGER AS $$
DECLARE
  doc_title TEXT;
  author_name TEXT;
  relevant_users UUID[];
  user_record RECORD;
BEGIN
  -- Buscar nome do autor
  SELECT name INTO author_name FROM users WHERE id = NEW.user_id;
  
  -- Determinar usuários relevantes baseado no tipo de documento
  IF NEW.document_type = 'pea' THEN
    doc_title := 'PEA';
    
    -- Notificar docentes da disciplina e coordenador do PEI
    FOR user_record IN
      SELECT DISTINCT u.id
      FROM peas p
      JOIN pei_disciplines pd ON p.pei_discipline_id = pd.id
      JOIN peis pei ON pd.pei_id = pei.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id OR u.id = pei.coordinator_id
      WHERE p.id = NEW.document_id 
        AND u.id != NEW.user_id
        AND ud.active = true
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id, comment_id)
      VALUES (
        user_record.id,
        'comment_added',
        'Novo comentário em ' || doc_title,
        author_name || ' comentou: ' || LEFT(NEW.comment, 100) || CASE WHEN LENGTH(NEW.comment) > 100 THEN '...' ELSE '' END,
        NEW.document_type,
        NEW.document_id,
        NEW.id
      );
    END LOOP;
    
  ELSIF NEW.document_type = 'rai' THEN
    doc_title := 'RAI';
    
    -- Notificar docentes e coordenador
    FOR user_record IN
      SELECT DISTINCT u.id
      FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON p.pei_discipline_id = pd.id
      JOIN peis pei ON pd.pei_id = pei.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id OR u.id = pei.coordinator_id
      WHERE r.id = NEW.document_id 
        AND u.id != NEW.user_id
        AND ud.active = true
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id, comment_id)
      VALUES (
        user_record.id,
        'comment_added',
        'Novo comentário em ' || doc_title,
        author_name || ' comentou: ' || LEFT(NEW.comment, 100) || CASE WHEN LENGTH(NEW.comment) > 100 THEN '...' ELSE '' END,
        NEW.document_type,
        NEW.document_id,
        NEW.id
      );
    END LOOP;
    
  ELSIF NEW.document_type = 'pei' THEN
    doc_title := 'PEI';
    
    -- Notificar coordenador e docentes de todas as disciplinas do PEI
    FOR user_record IN
      SELECT DISTINCT u.id
      FROM peis pei
      LEFT JOIN pei_disciplines pd ON pd.pei_id = pei.id
      LEFT JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id OR u.id = pei.coordinator_id
      WHERE pei.id = NEW.document_id 
        AND u.id != NEW.user_id
        AND (ud.active = true OR ud.id IS NULL)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id, comment_id)
      VALUES (
        user_record.id,
        'comment_added',
        'Novo comentário em ' || doc_title,
        author_name || ' comentou: ' || LEFT(NEW.comment, 100) || CASE WHEN LENGTH(NEW.comment) > 100 THEN '...' ELSE '' END,
        NEW.document_type,
        NEW.document_id,
        NEW.id
      );
    END LOOP;
    
  ELSIF NEW.document_type = 'paee' THEN
    doc_title := 'PAEE';
    
    -- Notificar todos os coordenadores e docentes envolvidos nos PEIs deste PAEE
    FOR user_record IN
      SELECT DISTINCT u.id
      FROM paees pa
      JOIN peis pei ON pei.paee_id = pa.id
      LEFT JOIN pei_disciplines pd ON pd.pei_id = pei.id
      LEFT JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id OR u.id = pei.coordinator_id
      WHERE pa.id = NEW.document_id 
        AND u.id != NEW.user_id
        AND (ud.active = true OR ud.id IS NULL)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id, comment_id)
      VALUES (
        user_record.id,
        'comment_added',
        'Novo comentário em ' || doc_title,
        author_name || ' comentou: ' || LEFT(NEW.comment, 100) || CASE WHEN LENGTH(NEW.comment) > 100 THEN '...' ELSE '' END,
        NEW.document_type,
        NEW.document_id,
        NEW.id
      );
    END LOOP;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- Trigger para notificar sobre novos comentários
CREATE TRIGGER trigger_notify_comment
AFTER INSERT ON document_comments
FOR EACH ROW
EXECUTE FUNCTION notify_comment_added();

-- Habilitar Realtime para notifications
ALTER PUBLICATION supabase_realtime ADD TABLE notifications;