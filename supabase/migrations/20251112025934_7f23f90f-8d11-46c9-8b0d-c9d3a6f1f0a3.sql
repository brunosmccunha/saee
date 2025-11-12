-- Corrigir trigger auto_create_rai para não usar fallback semestral
-- RAI deve herdar periodicidade do PEA sem fallback

CREATE OR REPLACE FUNCTION auto_create_rai()
RETURNS TRIGGER AS $$
DECLARE
  v_periodicidade TEXT;
  v_prazo DATE;
  v_dias_aviso INTEGER;
BEGIN
  -- Só criar RAI se o PEA foi marcado como "Concluído"
  IF NEW.status = 'Concluído' AND OLD.status != 'Concluído' THEN
    
    -- Herdar periodicidade do PEA (SEM fallback para semestral)
    v_periodicidade := NEW.periodicidade_avaliacao;
    
    -- Só calcular prazo se houver periodicidade definida no PEA
    IF v_periodicidade IS NOT NULL THEN
      v_prazo := calcular_proxima_data(v_periodicidade, CURRENT_DATE);
      v_dias_aviso := COALESCE(NEW.dias_aviso_antecipado, 7);
    ELSE
      v_prazo := NULL;
      v_dias_aviso := NULL;
    END IF;
    
    -- Criar RAI
    INSERT INTO rais (
      pea_id, 
      status, 
      periodicidade_avaliacao, 
      prazo_conclusao,
      dias_aviso_antecipado
    )
    VALUES (
      NEW.id, 
      'Pendente', 
      v_periodicidade, 
      v_prazo,
      v_dias_aviso
    );
  END IF;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;