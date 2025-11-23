-- ========================================
-- CORREÇÃO: PEAs vazios, alertas órfãos e trigger criar_alerta_pea
-- ========================================

-- 1. Adicionar coluna pea_id à tabela demands
ALTER TABLE demands ADD COLUMN IF NOT EXISTS pea_id UUID REFERENCES peas(id) ON DELETE SET NULL;

-- 2. Limpar prazo_conclusao de PEAs que não têm módulos preenchidos
UPDATE peas
SET prazo_conclusao = NULL
WHERE prazo_conclusao IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM pea_modules pm 
    WHERE pm.pea_id = peas.id
  );

-- 3. Deletar alertas órfãos de PEAs sem módulos
DELETE FROM deadline_alerts
WHERE tipo = 'PEA'
  AND NOT EXISTS (
    SELECT 1 FROM pea_modules pm
    WHERE pm.pea_id = deadline_alerts.registro_id
  );

-- 4. Recriar o trigger criar_alerta_pea() com validação de módulos
DROP TRIGGER IF EXISTS trigger_criar_alerta_pea ON peas;
DROP FUNCTION IF EXISTS criar_alerta_pea();

CREATE OR REPLACE FUNCTION criar_alerta_pea()
RETURNS TRIGGER AS $$
DECLARE
  v_coordinator_id UUID;
  v_has_modules BOOLEAN;
BEGIN
  -- Só criar alerta se prazo_conclusao foi definido
  IF NEW.prazo_conclusao IS NOT NULL THEN
    
    -- ✅ NOVO: Verificar se PEA tem pelo menos 1 módulo
    SELECT EXISTS(
      SELECT 1 FROM pea_modules 
      WHERE pea_id = NEW.id
    ) INTO v_has_modules;
    
    -- ✅ Só criar alerta se PEA tiver módulos
    IF v_has_modules THEN
      -- Buscar coordenador do PEI relacionado
      SELECT p.coordinator_id INTO v_coordinator_id
      FROM peis p
      JOIN pei_disciplines pd ON pd.pei_id = p.id
      WHERE pd.id = NEW.pei_discipline_id;

      -- Criar ou atualizar alerta
      INSERT INTO deadline_alerts (
        tipo, registro_id, prazo_vencimento, responsavel_id, coordenador_id, dias_ate_vencimento
      )
      VALUES (
        'PEA', NEW.id, NEW.prazo_conclusao, NEW.teacher_id, v_coordinator_id,
        NEW.prazo_conclusao - CURRENT_DATE
      )
      ON CONFLICT (tipo, registro_id) 
      DO UPDATE SET
        prazo_vencimento = EXCLUDED.prazo_vencimento,
        dias_ate_vencimento = EXCLUDED.dias_ate_vencimento,
        atualizado_em = NOW();
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

CREATE TRIGGER trigger_criar_alerta_pea
AFTER INSERT OR UPDATE ON peas
FOR EACH ROW
EXECUTE FUNCTION criar_alerta_pea();