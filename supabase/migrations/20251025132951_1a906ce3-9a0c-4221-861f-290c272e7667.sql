-- =====================================================
-- FASE 2 e 3: Sistema de Upload e Controle de Prazos
-- =====================================================

-- 1. Criar bucket de storage para anexos de PEI
INSERT INTO storage.buckets (id, name, public)
VALUES ('pei-attachments', 'pei-attachments', false)
ON CONFLICT (id) DO NOTHING;

-- 2. RLS Policies para o bucket
CREATE POLICY "Usuários autenticados podem fazer upload"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (bucket_id = 'pei-attachments');

CREATE POLICY "Usuários podem ler arquivos do PEI"
ON storage.objects FOR SELECT TO authenticated
USING (bucket_id = 'pei-attachments');

CREATE POLICY "Usuários podem deletar seus arquivos"
ON storage.objects FOR DELETE TO authenticated
USING (bucket_id = 'pei-attachments');

-- 3. Adicionar campos de prazo às tabelas
ALTER TABLE peis
ADD COLUMN IF NOT EXISTS periodicidade_avaliacao TEXT,
ADD COLUMN IF NOT EXISTS proxima_avaliacao_em DATE,
ADD COLUMN IF NOT EXISTS dias_aviso_antecipado INTEGER DEFAULT 7;

ALTER TABLE peas
ADD COLUMN IF NOT EXISTS periodicidade_avaliacao TEXT,
ADD COLUMN IF NOT EXISTS prazo_conclusao DATE,
ADD COLUMN IF NOT EXISTS dias_aviso_antecipado INTEGER DEFAULT 7;

ALTER TABLE rais
ADD COLUMN IF NOT EXISTS periodicidade_avaliacao TEXT,
ADD COLUMN IF NOT EXISTS prazo_conclusao DATE,
ADD COLUMN IF NOT EXISTS dias_aviso_antecipado INTEGER DEFAULT 7;

-- 4. Criar tabela de alertas de prazos
CREATE TABLE IF NOT EXISTS deadline_alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  tipo TEXT NOT NULL CHECK (tipo IN ('PEI', 'PEA', 'RAI')),
  registro_id UUID NOT NULL,
  prazo_vencimento DATE NOT NULL,
  status TEXT NOT NULL DEFAULT 'pendente' CHECK (status IN ('pendente', 'alertado', 'vencido', 'concluido')),
  responsavel_id UUID REFERENCES users(id),
  coordenador_id UUID REFERENCES users(id),
  dias_ate_vencimento INTEGER,
  criado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  atualizado_em TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Índices para performance
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_tipo ON deadline_alerts(tipo);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_status ON deadline_alerts(status);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_responsavel ON deadline_alerts(responsavel_id);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_coordenador ON deadline_alerts(coordenador_id);
CREATE INDEX IF NOT EXISTS idx_deadline_alerts_registro ON deadline_alerts(registro_id);

-- RLS para deadline_alerts
ALTER TABLE deadline_alerts ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários podem ver seus alertas"
ON deadline_alerts FOR SELECT
USING (
  responsavel_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR is_system_admin((auth.jwt() ->> 'email'::text))
);

CREATE POLICY "Sistema pode gerenciar alertas"
ON deadline_alerts FOR ALL
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

-- 5. Função para calcular próxima data
CREATE OR REPLACE FUNCTION calcular_proxima_data(
  periodicidade TEXT,
  data_inicio DATE
) RETURNS DATE AS $$
BEGIN
  RETURN CASE periodicidade
    WHEN 'mensal' THEN data_inicio + INTERVAL '1 month'
    WHEN 'bimestral' THEN data_inicio + INTERVAL '2 months'
    WHEN 'trimestral' THEN data_inicio + INTERVAL '3 months'
    WHEN 'semestral' THEN data_inicio + INTERVAL '6 months'
    WHEN 'anual' THEN data_inicio + INTERVAL '1 year'
    ELSE data_inicio + INTERVAL '6 months'
  END;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 6. Função de Validação Hierárquica
CREATE OR REPLACE FUNCTION validar_periodicidade_hierarquica(
  periodicidade_filho TEXT,
  periodicidade_pai TEXT
) RETURNS BOOLEAN AS $$
DECLARE
  meses_filho INTEGER;
  meses_pai INTEGER;
  mapeamento JSONB := '{
    "mensal": 1,
    "bimestral": 2,
    "trimestral": 3,
    "semestral": 6,
    "anual": 12
  }'::jsonb;
BEGIN
  IF periodicidade_filho IS NULL OR periodicidade_pai IS NULL THEN
    RETURN TRUE;
  END IF;
  
  meses_filho := (mapeamento->periodicidade_filho)::integer;
  meses_pai := (mapeamento->periodicidade_pai)::integer;
  
  RETURN meses_filho <= meses_pai;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- 7. Trigger para validar e calcular prazo do PEA
CREATE OR REPLACE FUNCTION validar_prazo_pea()
RETURNS TRIGGER AS $$
DECLARE
  v_periodicidade_pei TEXT;
BEGIN
  IF NEW.periodicidade_avaliacao IS NOT NULL THEN
    -- Buscar periodicidade do PEI
    SELECT pei.periodicidade_avaliacao INTO v_periodicidade_pei
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    WHERE pd.id = NEW.pei_discipline_id;
    
    -- Validar se PEA <= PEI
    IF v_periodicidade_pei IS NOT NULL AND 
       NOT validar_periodicidade_hierarquica(NEW.periodicidade_avaliacao, v_periodicidade_pei) THEN
      RAISE EXCEPTION 'A periodicidade do PEA (%) não pode ser maior que a periodicidade do PEI (%)', 
        NEW.periodicidade_avaliacao, v_periodicidade_pei;
    END IF;
    
    -- Calcular prazo de conclusão
    NEW.prazo_conclusao := calcular_proxima_data(NEW.periodicidade_avaliacao, CURRENT_DATE);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_validar_prazo_pea ON peas;
CREATE TRIGGER trigger_validar_prazo_pea
BEFORE INSERT OR UPDATE ON peas
FOR EACH ROW
EXECUTE FUNCTION validar_prazo_pea();

-- 8. Trigger para validar e calcular prazo do RAI
CREATE OR REPLACE FUNCTION validar_prazo_rai()
RETURNS TRIGGER AS $$
DECLARE
  v_periodicidade_pei TEXT;
BEGIN
  IF NEW.periodicidade_avaliacao IS NOT NULL THEN
    -- Buscar periodicidade do PEI através do PEA
    SELECT pei.periodicidade_avaliacao INTO v_periodicidade_pei
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pea.id = NEW.pea_id;
    
    -- Validar se RAI <= PEI
    IF v_periodicidade_pei IS NOT NULL AND 
       NOT validar_periodicidade_hierarquica(NEW.periodicidade_avaliacao, v_periodicidade_pei) THEN
      RAISE EXCEPTION 'A periodicidade do RAI (%) não pode ser maior que a periodicidade do PEI (%)', 
        NEW.periodicidade_avaliacao, v_periodicidade_pei;
    END IF;
    
    -- Calcular prazo de conclusão
    NEW.prazo_conclusao := calcular_proxima_data(NEW.periodicidade_avaliacao, CURRENT_DATE);
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_validar_prazo_rai ON rais;
CREATE TRIGGER trigger_validar_prazo_rai
BEFORE INSERT OR UPDATE ON rais
FOR EACH ROW
EXECUTE FUNCTION validar_prazo_rai();

-- 9. Trigger para criar alertas de PEI
CREATE OR REPLACE FUNCTION criar_alerta_pei()
RETURNS TRIGGER AS $$
BEGIN
  IF NEW.periodicidade_avaliacao IS NOT NULL AND NEW.proxima_avaliacao_em IS NOT NULL THEN
    -- Deletar alertas antigos do mesmo PEI
    DELETE FROM deadline_alerts WHERE tipo = 'PEI' AND registro_id = NEW.id;
    
    -- Criar novo alerta
    INSERT INTO deadline_alerts (
      tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id,
      dias_ate_vencimento
    )
    VALUES (
      'PEI', NEW.id, NEW.proxima_avaliacao_em, NEW.coordinator_id, NEW.coordinator_id,
      NEW.proxima_avaliacao_em - CURRENT_DATE
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_criar_alerta_pei ON peis;
CREATE TRIGGER trigger_criar_alerta_pei
AFTER INSERT OR UPDATE ON peis
FOR EACH ROW
EXECUTE FUNCTION criar_alerta_pei();

-- 10. Trigger para criar alertas de PEA
CREATE OR REPLACE FUNCTION criar_alerta_pea()
RETURNS TRIGGER AS $$
DECLARE
  v_coordinator_id UUID;
BEGIN
  IF NEW.prazo_conclusao IS NOT NULL THEN
    SELECT p.coordinator_id INTO v_coordinator_id
    FROM peis p
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    WHERE pd.id = NEW.pei_discipline_id;
    
    -- Deletar alertas antigos do mesmo PEA
    DELETE FROM deadline_alerts WHERE tipo = 'PEA' AND registro_id = NEW.id;
    
    -- Criar novo alerta
    INSERT INTO deadline_alerts (
      tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id,
      dias_ate_vencimento
    )
    VALUES (
      'PEA', NEW.id, NEW.prazo_conclusao, NEW.teacher_id, v_coordinator_id,
      NEW.prazo_conclusao - CURRENT_DATE
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_criar_alerta_pea ON peas;
CREATE TRIGGER trigger_criar_alerta_pea
AFTER INSERT OR UPDATE ON peas
FOR EACH ROW
EXECUTE FUNCTION criar_alerta_pea();

-- 11. Trigger para criar alertas de RAI
CREATE OR REPLACE FUNCTION criar_alerta_rai()
RETURNS TRIGGER AS $$
DECLARE
  v_coordinator_id UUID;
  v_teacher_id UUID;
BEGIN
  IF NEW.prazo_conclusao IS NOT NULL THEN
    SELECT p.coordinator_id, pea.teacher_id 
    INTO v_coordinator_id, v_teacher_id
    FROM peis p
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pea.id = NEW.pea_id;
    
    -- Deletar alertas antigos do mesmo RAI
    DELETE FROM deadline_alerts WHERE tipo = 'RAI' AND registro_id = NEW.id;
    
    -- Criar novo alerta
    INSERT INTO deadline_alerts (
      tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id,
      dias_ate_vencimento
    )
    VALUES (
      'RAI', NEW.id, NEW.prazo_conclusao, v_teacher_id, v_coordinator_id,
      NEW.prazo_conclusao - CURRENT_DATE
    );
  END IF;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

DROP TRIGGER IF EXISTS trigger_criar_alerta_rai ON rais;
CREATE TRIGGER trigger_criar_alerta_rai
AFTER INSERT OR UPDATE ON rais
FOR EACH ROW
EXECUTE FUNCTION criar_alerta_rai();