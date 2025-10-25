-- Criar tabela de comentários para PEAs e RAIs
CREATE TABLE pea_rai_comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  pea_id UUID REFERENCES peas(id) ON DELETE CASCADE NULL,
  rai_id UUID REFERENCES rais(id) ON DELETE CASCADE NULL,
  user_id UUID REFERENCES users(id) NOT NULL,
  comment TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  CONSTRAINT check_pea_or_rai CHECK (
    (pea_id IS NOT NULL AND rai_id IS NULL) OR 
    (pea_id IS NULL AND rai_id IS NOT NULL)
  )
);

-- Índices para performance
CREATE INDEX idx_pea_rai_comments_pea_id ON pea_rai_comments(pea_id);
CREATE INDEX idx_pea_rai_comments_rai_id ON pea_rai_comments(rai_id);
CREATE INDEX idx_pea_rai_comments_created_at ON pea_rai_comments(created_at DESC);

-- RLS Policies
ALTER TABLE pea_rai_comments ENABLE ROW LEVEL SECURITY;

-- Docentes e membros do grupo podem ver comentários
CREATE POLICY "Docentes e grupo podem ver comentários"
  ON pea_rai_comments FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = pea_rai_comments.pea_id
      AND (
        p.teacher_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email')
        OR pa.group_id = get_user_group_id(auth.jwt()->>'email')
        OR is_system_admin(auth.jwt()->>'email')
      )
    )
    OR EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE r.id = pea_rai_comments.rai_id
      AND (
        p.teacher_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email')
        OR pa.group_id = get_user_group_id(auth.jwt()->>'email')
        OR is_system_admin(auth.jwt()->>'email')
      )
    )
  );

-- Usuários autenticados podem inserir comentários
CREATE POLICY "Usuários podem inserir comentários"
  ON pea_rai_comments FOR INSERT
  WITH CHECK (
    user_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email')
  );

-- Usuários podem atualizar seus próprios comentários
CREATE POLICY "Usuários podem atualizar próprios comentários"
  ON pea_rai_comments FOR UPDATE
  USING (user_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email'))
  WITH CHECK (user_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email'));

-- Usuários podem deletar seus próprios comentários
CREATE POLICY "Usuários podem deletar próprios comentários"
  ON pea_rai_comments FOR DELETE
  USING (user_id = (SELECT id FROM users WHERE email = auth.jwt()->>'email'));

-- Trigger para atualizar updated_at
CREATE OR REPLACE FUNCTION update_pea_rai_comments_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER update_pea_rai_comments_updated_at
  BEFORE UPDATE ON pea_rai_comments
  FOR EACH ROW
  EXECUTE FUNCTION update_pea_rai_comments_updated_at();