-- Passo 1: Corrigir RAI existente da Andrea
-- Atualizar RAI para herdar periodicidade do PEA e calcular prazo
UPDATE rais r
SET 
  periodicidade_avaliacao = pea.periodicidade_avaliacao,
  prazo_conclusao = calcular_proxima_data(pea.periodicidade_avaliacao, r.created_at::date),
  updated_at = NOW()
FROM peas pea
WHERE r.pea_id = pea.id
  AND r.id = '0efcd8b4-258c-42fa-bdda-070d2df6ec26'
  AND pea.periodicidade_avaliacao IS NOT NULL;

-- Passo 2: Melhorar trigger auto_create_rai para sempre definir prazo
CREATE OR REPLACE FUNCTION public.auto_create_rai()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  new_rai_id UUID;
  v_periodicidade TEXT;
  v_prazo DATE;
BEGIN
  -- Verificar se PEA foi marcado como concluído
  IF NEW.status = 'Concluído' AND (OLD.status IS NULL OR OLD.status != 'Concluído') THEN
    -- Verificar se já existe RAI para este PEA
    IF NOT EXISTS (SELECT 1 FROM rais WHERE pea_id = NEW.id) THEN
      
      -- Determinar periodicidade: usar do PEA ou padrão 'semestral'
      v_periodicidade := COALESCE(NEW.periodicidade_avaliacao, 'semestral');
      
      -- Calcular prazo de conclusão
      v_prazo := calcular_proxima_data(v_periodicidade, CURRENT_DATE);
      
      -- Criar RAI automaticamente com prazo garantido
      INSERT INTO rais (
        pea_id,
        status,
        periodicidade_avaliacao,
        prazo_conclusao
      )
      VALUES (
        NEW.id,
        'Em elaboração',
        v_periodicidade,
        v_prazo
      )
      RETURNING id INTO new_rai_id;
      
      -- Criar notificação para o professor
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        document_type,
        document_id
      )
      VALUES (
        NEW.teacher_id,
        'rai_criado',
        'Novo RAI criado automaticamente',
        'Um Relatório de Acompanhamento Individual foi gerado automaticamente após a conclusão do PEA.',
        'rai',
        new_rai_id
      );
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;