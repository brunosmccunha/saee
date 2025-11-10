-- ========================================
-- FASE 1.1: Corrigir Permissões do Perfil "Professores"
-- ========================================
-- Remover permissões indevidas (add_pei, edit_pei, delete_demand)
DELETE FROM permissions 
WHERE profile_id = '067427af-b89a-48a6-9a07-253ef143613a'
  AND permission IN ('add_pei', 'edit_pei', 'delete_demand');

-- ========================================
-- FASE 2.1: Criar Notificação Retroativa para Andrea
-- ========================================
INSERT INTO notifications (user_id, type, title, message, document_type, document_id, read)
VALUES (
  '78e08c78-7336-4543-a5cc-19eca3cef2a1',
  'pea_criado',
  'Novo PEA para preenchimento',
  'Um Plano Educacional Adaptado foi criado e aguarda seu preenchimento.',
  'pea',
  'ebd74620-1c04-46cc-8917-82a2d538d34a',
  false
)
ON CONFLICT DO NOTHING;

-- ========================================
-- FASE 4.1: Criar Alertas de Deadline para PEA de Andrea
-- ========================================
INSERT INTO deadline_alerts (
  tipo, 
  registro_id, 
  prazo_vencimento, 
  responsavel_id, 
  coordenador_id,
  dias_ate_vencimento
)
SELECT 
  'PEA',
  p.id,
  p.prazo_conclusao,
  p.teacher_id,
  (SELECT pei.coordinator_id FROM peis pei 
   JOIN pei_disciplines pd ON pd.pei_id = pei.id 
   WHERE pd.id = p.pei_discipline_id),
  (p.prazo_conclusao - CURRENT_DATE)
FROM peas p
WHERE p.id = 'ebd74620-1c04-46cc-8917-82a2d538d34a'
  AND p.prazo_conclusao IS NOT NULL
  AND NOT EXISTS (
    SELECT 1 FROM deadline_alerts 
    WHERE tipo = 'PEA' AND registro_id = p.id
  );

-- ========================================
-- FASE 2.2: Criar Trigger para Notificações de PEA
-- ========================================
CREATE OR REPLACE FUNCTION notify_teacher_pea_created()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  teacher_user_id UUID;
  student_name TEXT;
  discipline_name TEXT;
BEGIN
  -- Buscar teacher_id
  teacher_user_id := NEW.teacher_id;
  
  -- Buscar nome do estudante e disciplina
  SELECT u.name, d.name INTO student_name, discipline_name
  FROM peis p
  JOIN paees pa ON pa.id = p.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN pei_disciplines pd ON pd.pei_id = p.id
  JOIN disciplines d ON d.id = pd.discipline_id
  WHERE pd.id = NEW.pei_discipline_id
  LIMIT 1;
  
  -- Criar notificação
  INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
  VALUES (
    teacher_user_id,
    'pea_criado',
    'Novo PEA atribuído',
    'Um PEA foi criado para o estudante ' || COALESCE(student_name, 'sem nome') || 
    ' na disciplina ' || COALESCE(discipline_name, 'sem nome') || '. Acesse para preencher.',
    'pea',
    NEW.id
  );
  
  RETURN NEW;
END;
$$;

-- Criar trigger apenas se não existir
DROP TRIGGER IF EXISTS trigger_notificar_professor_pea ON peas;
CREATE TRIGGER trigger_notificar_professor_pea
AFTER INSERT ON peas
FOR EACH ROW
EXECUTE FUNCTION notify_teacher_pea_created();

-- ========================================
-- FASE 5.1: Criar Trigger para Auto-Criação de RAI
-- ========================================
CREATE OR REPLACE FUNCTION auto_create_rai()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  new_rai_id UUID;
BEGIN
  -- Verificar se PEA foi marcado como concluído
  IF NEW.status = 'Concluído' AND (OLD.status IS NULL OR OLD.status != 'Concluído') THEN
    -- Verificar se já existe RAI para este PEA
    IF NOT EXISTS (SELECT 1 FROM rais WHERE pea_id = NEW.id) THEN
      -- Criar RAI automaticamente
      INSERT INTO rais (
        pea_id,
        status,
        periodicidade_avaliacao,
        prazo_conclusao
      )
      VALUES (
        NEW.id,
        'Em elaboração',
        NEW.periodicidade_avaliacao,
        CASE 
          WHEN NEW.periodicidade_avaliacao IS NOT NULL THEN
            calcular_proxima_data(NEW.periodicidade_avaliacao, CURRENT_DATE)
          ELSE
            NULL
        END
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
$$;

-- Criar trigger apenas se não existir
DROP TRIGGER IF EXISTS trigger_auto_create_rai ON peas;
CREATE TRIGGER trigger_auto_create_rai
AFTER UPDATE ON peas
FOR EACH ROW
WHEN (NEW.status = 'Concluído' AND (OLD.status IS NULL OR OLD.status IS DISTINCT FROM 'Concluído'))
EXECUTE FUNCTION auto_create_rai();