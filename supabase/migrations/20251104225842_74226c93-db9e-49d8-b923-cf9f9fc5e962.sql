-- FASE 1: Remover política RLS problemática que causa erro 500
DROP POLICY IF EXISTS "Allow authenticated users to read RAIs" ON rais;

-- Criar política RLS simplificada (sem JOINs complexos)
-- Temporariamente permitir que todos os usuários autenticados vejam RAIs
-- Isso evita queries pesadas com múltiplos EXISTS
CREATE POLICY "Allow authenticated users to read RAIs - Simple"
ON rais FOR SELECT
TO authenticated
USING (auth.role() = 'authenticated');

-- FASE 2: Adicionar índices para melhorar performance

-- Índices para tabela rais (acelera queries de RAIs)
CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON rais(pea_id);
CREATE INDEX IF NOT EXISTS idx_rais_status ON rais(status);
CREATE INDEX IF NOT EXISTS idx_rais_created_at ON rais(created_at DESC);

-- Índices para tabela peas (também está lenta)
CREATE INDEX IF NOT EXISTS idx_peas_pei_discipline_id ON peas(pei_discipline_id);
CREATE INDEX IF NOT EXISTS idx_peas_teacher_id ON peas(teacher_id);
CREATE INDEX IF NOT EXISTS idx_peas_status ON peas(status);

-- Índices para relacionamentos frequentemente consultados
CREATE INDEX IF NOT EXISTS idx_peis_paee_id ON peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_discipline_id ON pei_disciplines(discipline_id);

-- Índice para user_disciplines (usado em verificações de acesso)
CREATE INDEX IF NOT EXISTS idx_user_disciplines_user_id ON user_disciplines(user_id) WHERE active = true;
CREATE INDEX IF NOT EXISTS idx_user_disciplines_discipline_id ON user_disciplines(discipline_id) WHERE active = true;