-- ====================================================================
-- FASE 1: Função para sincronizar periodicidade do Módulo 11 → peis
-- ====================================================================

CREATE OR REPLACE FUNCTION sync_pei_periodicity()
RETURNS TRIGGER AS $$
DECLARE
  v_periodicidade TEXT;
  v_dias_aviso INTEGER;
  v_proxima_data DATE;
BEGIN
  -- Só processar se for módulo 11
  IF NEW.module_number = 11 THEN
    v_periodicidade := NEW.module_data->>'periodicidade_avaliacao';
    v_dias_aviso := COALESCE((NEW.module_data->>'dias_aviso_antecipado')::INTEGER, 7);
    
    -- Calcular próxima avaliação baseada em periodicidade
    IF v_periodicidade IS NOT NULL THEN
      CASE v_periodicidade
        WHEN 'mensal' THEN 
          v_proxima_data := CURRENT_DATE + INTERVAL '1 month';
        WHEN 'bimestral' THEN 
          v_proxima_data := CURRENT_DATE + INTERVAL '2 months';
        WHEN 'trimestral' THEN 
          v_proxima_data := CURRENT_DATE + INTERVAL '3 months';
        WHEN 'semestral' THEN 
          v_proxima_data := CURRENT_DATE + INTERVAL '6 months';
        WHEN 'anual' THEN 
          v_proxima_data := CURRENT_DATE + INTERVAL '1 year';
        ELSE 
          v_proxima_data := NULL;
      END CASE;
      
      -- Atualizar tabela peis
      UPDATE peis
      SET 
        periodicidade_avaliacao = v_periodicidade,
        proxima_avaliacao_em = v_proxima_data,
        dias_aviso_antecipado = v_dias_aviso
      WHERE id = NEW.pei_id;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ====================================================================
-- FASE 2: Trigger para executar sincronização
-- ====================================================================

DROP TRIGGER IF EXISTS trigger_sync_pei_periodicity ON pei_modules;

CREATE TRIGGER trigger_sync_pei_periodicity
AFTER INSERT OR UPDATE ON pei_modules
FOR EACH ROW
EXECUTE FUNCTION sync_pei_periodicity();

-- ====================================================================
-- FASE 3: Migração de dados existentes
-- ====================================================================

-- Atualizar PEIs existentes que têm periodicidade no Módulo 11
UPDATE peis p
SET 
  periodicidade_avaliacao = pm.module_data->>'periodicidade_avaliacao',
  dias_aviso_antecipado = COALESCE((pm.module_data->>'dias_aviso_antecipado')::INTEGER, 7),
  proxima_avaliacao_em = CASE (pm.module_data->>'periodicidade_avaliacao')
    WHEN 'mensal' THEN CURRENT_DATE + INTERVAL '1 month'
    WHEN 'bimestral' THEN CURRENT_DATE + INTERVAL '2 months'
    WHEN 'trimestral' THEN CURRENT_DATE + INTERVAL '3 months'
    WHEN 'semestral' THEN CURRENT_DATE + INTERVAL '6 months'
    WHEN 'anual' THEN CURRENT_DATE + INTERVAL '1 year'
    ELSE NULL
  END
FROM pei_modules pm
WHERE pm.pei_id = p.id 
  AND pm.module_number = 11
  AND pm.module_data->>'periodicidade_avaliacao' IS NOT NULL;

-- ====================================================================
-- FASE 4: Atualizar trigger criar_alerta_pei() para recalcular próxima data
-- ====================================================================

CREATE OR REPLACE FUNCTION criar_alerta_pei()
RETURNS TRIGGER AS $$
BEGIN
  -- Recalcular próxima avaliação se periodicidade mudou e data está nula ou passada
  IF NEW.periodicidade_avaliacao IS NOT NULL AND 
     (NEW.proxima_avaliacao_em IS NULL OR NEW.proxima_avaliacao_em <= CURRENT_DATE) THEN
    
    NEW.proxima_avaliacao_em := CASE NEW.periodicidade_avaliacao
      WHEN 'mensal' THEN CURRENT_DATE + INTERVAL '1 month'
      WHEN 'bimestral' THEN CURRENT_DATE + INTERVAL '2 months'
      WHEN 'trimestral' THEN CURRENT_DATE + INTERVAL '3 months'
      WHEN 'semestral' THEN CURRENT_DATE + INTERVAL '6 months'
      WHEN 'anual' THEN CURRENT_DATE + INTERVAL '1 year'
      ELSE NULL
    END;
  END IF;
  
  -- Criar/atualizar alerta se tudo estiver preenchido
  IF NEW.periodicidade_avaliacao IS NOT NULL AND NEW.proxima_avaliacao_em IS NOT NULL THEN
    -- Remover alertas antigos do mesmo PEI
    DELETE FROM deadline_alerts WHERE tipo = 'PEI' AND registro_id = NEW.id;
    
    -- Criar novo alerta
    INSERT INTO deadline_alerts (
      tipo, 
      registro_id, 
      prazo_vencimento, 
      responsavel_id, 
      coordenador_id,
      dias_ate_vencimento
    )
    VALUES (
      'PEI', 
      NEW.id, 
      NEW.proxima_avaliacao_em, 
      NEW.coordinator_id, 
      NEW.coordinator_id,
      NEW.proxima_avaliacao_em - CURRENT_DATE
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;