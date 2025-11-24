-- ========================================
-- FASE 1: Sistema de Notificações Agregadas
-- Adiciona metadata JSONB e funções de agregação
-- ========================================

-- 1. Adicionar coluna metadata à tabela notifications
ALTER TABLE notifications ADD COLUMN IF NOT EXISTS metadata JSONB DEFAULT '{}'::jsonb;

-- 2. Criar índice GIN para performance em consultas JSONB
CREATE INDEX IF NOT EXISTS idx_notifications_metadata ON notifications USING GIN (metadata);

-- 3. Função auxiliar: obter nome do módulo baseado no tipo de documento
CREATE OR REPLACE FUNCTION get_module_name(doc_type TEXT, module_num INT)
RETURNS TEXT AS $$
BEGIN
  RETURN CASE doc_type
    WHEN 'pei' THEN (
      CASE module_num
        WHEN 7 THEN 'Módulo 7: Dados da Família'
        WHEN 8 THEN 'Módulo 8: Desenvolvimento'
        WHEN 9 THEN 'Módulo 9: Estratégias Pedagógicas'
        WHEN 10 THEN 'Módulo 10: Recursos e Apoios'
        WHEN 11 THEN 'Módulo 11: Avaliação'
        ELSE 'Módulo ' || module_num::text
      END
    )
    WHEN 'paee' THEN (
      CASE module_num
        WHEN 1 THEN 'Módulo 1: Dados Pessoais'
        WHEN 2 THEN 'Módulo 2: Avaliação Pedagógica'
        WHEN 3 THEN 'Módulo 3: Necessidades Educacionais'
        WHEN 4 THEN 'Módulo 4: Recursos de Acessibilidade'
        WHEN 5 THEN 'Módulo 5: Atendimento Educacional'
        WHEN 6 THEN 'Módulo 6: Autorização e Assinaturas'
        ELSE 'Módulo ' || module_num::text
      END
    )
    WHEN 'pea' THEN (
      CASE module_num
        WHEN 1 THEN 'Módulo 1: Plano de Ensino Adaptado'
        ELSE 'Módulo ' || module_num::text
      END
    )
    WHEN 'rai' THEN (
      CASE module_num
        WHEN 1 THEN 'Módulo 1: Relatório de Acompanhamento'
        ELSE 'Módulo ' || module_num::text
      END
    )
    ELSE 'Módulo ' || module_num::text
  END;
END;
$$ LANGUAGE plpgsql IMMUTABLE;

-- 4. Função principal: upsert de notificação agregada
CREATE OR REPLACE FUNCTION upsert_aggregated_notification(
  p_user_id UUID,
  p_title TEXT,
  p_message TEXT,
  p_type TEXT,
  p_document_type TEXT,
  p_document_id UUID,
  p_module_number INT DEFAULT NULL,
  p_module_name TEXT DEFAULT NULL
)
RETURNS UUID AS $$
DECLARE
  v_existing_notification_id UUID;
  v_existing_metadata JSONB;
  v_new_metadata JSONB;
  v_aggregated_notifications JSONB;
  v_changes_count INT;
  v_modules_list TEXT;
  v_result_id UUID;
BEGIN
  -- Buscar notificação não lida dos últimos 5 minutos para o mesmo documento
  SELECT id, metadata INTO v_existing_notification_id, v_existing_metadata
  FROM notifications
  WHERE user_id = p_user_id
    AND document_id = p_document_id
    AND document_type = p_document_type
    AND type = p_type
    AND read = false
    AND archived = false
    AND created_at > NOW() - INTERVAL '5 minutes'
  ORDER BY created_at DESC
  LIMIT 1;

  IF v_existing_notification_id IS NOT NULL THEN
    -- Notificação encontrada: agregar
    v_existing_metadata := COALESCE(v_existing_metadata, '{}'::jsonb);
    v_aggregated_notifications := COALESCE(v_existing_metadata->'aggregated_notifications', '[]'::jsonb);
    
    -- Adicionar novo módulo ao array de agregados
    IF p_module_number IS NOT NULL THEN
      v_aggregated_notifications := v_aggregated_notifications || jsonb_build_object(
        'module', p_module_number,
        'module_name', p_module_name,
        'timestamp', NOW()
      )::jsonb;
    END IF;
    
    -- Contar mudanças
    v_changes_count := jsonb_array_length(v_aggregated_notifications);
    
    -- Construir lista de módulos
    SELECT string_agg(DISTINCT (elem->>'module_name')::text, ', ' ORDER BY (elem->>'module_name')::text)
    INTO v_modules_list
    FROM jsonb_array_elements(v_aggregated_notifications) AS elem;
    
    -- Atualizar metadata
    v_new_metadata := jsonb_build_object(
      'module_number', p_module_number,
      'module_name', p_module_name,
      'aggregated_notifications', v_aggregated_notifications,
      'changes_count', v_changes_count
    );
    
    -- Atualizar notificação existente
    UPDATE notifications
    SET 
      message = CASE 
        WHEN v_changes_count > 1 THEN 
          regexp_replace(p_message, ' foi (atualizado|atualizada)', 
            ' - ' || v_changes_count || ' atualizações recentes (' || v_modules_list || ')')
        ELSE p_message
      END,
      metadata = v_new_metadata,
      created_at = NOW() -- Atualizar timestamp para manter no topo
    WHERE id = v_existing_notification_id;
    
    v_result_id := v_existing_notification_id;
  ELSE
    -- Notificação não encontrada: criar nova
    v_new_metadata := jsonb_build_object(
      'module_number', p_module_number,
      'module_name', p_module_name,
      'aggregated_notifications', CASE 
        WHEN p_module_number IS NOT NULL THEN
          jsonb_build_array(
            jsonb_build_object(
              'module', p_module_number,
              'module_name', p_module_name,
              'timestamp', NOW()
            )
          )
        ELSE '[]'::jsonb
      END,
      'changes_count', 1
    );
    
    INSERT INTO notifications (user_id, title, message, type, document_type, document_id, metadata)
    VALUES (p_user_id, p_title, p_message, p_type, p_document_type, p_document_id, v_new_metadata)
    RETURNING id INTO v_result_id;
  END IF;
  
  RETURN v_result_id;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- ========================================
-- FASE 2: Atualizar Triggers de Notificação
-- ========================================

-- 5. Atualizar trigger de notificação de PEI
CREATE OR REPLACE FUNCTION notify_pei_updated()
RETURNS TRIGGER AS $$
DECLARE
  v_student_name TEXT;
  v_module_number INT;
  v_module_name TEXT;
  v_admin_id UUID;
  v_clai_id UUID;
  v_coordinator_id UUID;
  v_teacher RECORD;
  v_student_group_id UUID;
BEGIN
  -- Obter nome do estudante e group_id
  SELECT u.name, u.group_id INTO v_student_name, v_student_group_id
  FROM users u
  WHERE u.id = NEW.student_id;

  -- Detectar qual módulo foi alterado (comparando OLD e NEW)
  v_module_number := NULL;
  IF OLD.module_7_data IS DISTINCT FROM NEW.module_7_data THEN v_module_number := 7; END IF;
  IF OLD.module_8_data IS DISTINCT FROM NEW.module_8_data THEN v_module_number := 8; END IF;
  IF OLD.module_9_data IS DISTINCT FROM NEW.module_9_data THEN v_module_number := 9; END IF;
  IF OLD.module_10_data IS DISTINCT FROM NEW.module_10_data THEN v_module_number := 10; END IF;
  IF OLD.module_11_data IS DISTINCT FROM NEW.module_11_data THEN v_module_number := 11; END IF;
  
  v_module_name := get_module_name('pei', v_module_number);

  -- Notificar Administrador Geral
  SELECT user_id INTO v_admin_id
  FROM user_profiles
  WHERE profile_id = (SELECT id FROM permission_profiles WHERE name = 'Administrador Geral')
    AND (user_group_id = v_student_group_id OR user_group_id IS NULL)
  LIMIT 1;

  IF v_admin_id IS NOT NULL AND v_admin_id != NEW.updated_by THEN
    PERFORM upsert_aggregated_notification(
      v_admin_id,
      'PEI Atualizado',
      'O PEI do estudante ' || v_student_name || ' foi atualizado',
      'pei_updated',
      'pei',
      NEW.id,
      v_module_number,
      v_module_name
    );
  END IF;

  -- Notificar CLAI
  SELECT user_id INTO v_clai_id
  FROM user_profiles
  WHERE profile_id = (SELECT id FROM permission_profiles WHERE name = 'CLAI')
    AND user_group_id = v_student_group_id
  LIMIT 1;

  IF v_clai_id IS NOT NULL AND v_clai_id != NEW.updated_by THEN
    PERFORM upsert_aggregated_notification(
      v_clai_id,
      'PEI Atualizado',
      'O PEI do estudante ' || v_student_name || ' foi atualizado',
      'pei_updated',
      'pei',
      NEW.id,
      v_module_number,
      v_module_name
    );
  END IF;

  -- Notificar Coordenador do Curso
  SELECT c.coordenador_id INTO v_coordinator_id
  FROM courses c
  WHERE c.id = NEW.course_id;

  IF v_coordinator_id IS NOT NULL AND v_coordinator_id != NEW.updated_by THEN
    PERFORM upsert_aggregated_notification(
      v_coordinator_id,
      'PEI Atualizado',
      'O PEI do estudante ' || v_student_name || ' foi atualizado',
      'pei_updated',
      'pei',
      NEW.id,
      v_module_number,
      v_module_name
    );
  END IF;

  -- Notificar Professores vinculados
  FOR v_teacher IN 
    SELECT DISTINCT dt.teacher_id
    FROM discipline_teachers dt
    INNER JOIN pei_disciplines pd ON pd.discipline_id = dt.discipline_id
    WHERE pd.pei_id = NEW.id AND pd.active = true
  LOOP
    IF v_teacher.teacher_id != NEW.updated_by THEN
      PERFORM upsert_aggregated_notification(
        v_teacher.teacher_id,
        'PEI Atualizado',
        'O PEI do estudante ' || v_student_name || ' foi atualizado',
        'pei_updated',
        'pei',
        NEW.id,
        v_module_number,
        v_module_name
      );
    END IF;
  END LOOP;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 6. Atualizar trigger de notificação de PAEE
CREATE OR REPLACE FUNCTION notify_paee_updated()
RETURNS TRIGGER AS $$
DECLARE
  v_student_name TEXT;
  v_module_number INT;
  v_module_name TEXT;
  v_admin_id UUID;
  v_clai_id UUID;
  v_coordinator_id UUID;
  v_student_group_id UUID;
BEGIN
  -- Obter nome do estudante e group_id
  SELECT u.name, u.group_id INTO v_student_name, v_student_group_id
  FROM users u
  WHERE u.id = NEW.student_id;

  -- Detectar qual módulo foi alterado
  v_module_number := NULL;
  IF OLD.module_1_data IS DISTINCT FROM NEW.module_1_data THEN v_module_number := 1; END IF;
  IF OLD.module_2_data IS DISTINCT FROM NEW.module_2_data THEN v_module_number := 2; END IF;
  IF OLD.module_3_data IS DISTINCT FROM NEW.module_3_data THEN v_module_number := 3; END IF;
  IF OLD.module_4_data IS DISTINCT FROM NEW.module_4_data THEN v_module_number := 4; END IF;
  IF OLD.module_5_data IS DISTINCT FROM NEW.module_5_data THEN v_module_number := 5; END IF;
  IF OLD.module_6_data IS DISTINCT FROM NEW.module_6_data THEN v_module_number := 6; END IF;
  
  v_module_name := get_module_name('paee', v_module_number);

  -- Notificar Administrador Geral
  SELECT user_id INTO v_admin_id
  FROM user_profiles
  WHERE profile_id = (SELECT id FROM permission_profiles WHERE name = 'Administrador Geral')
    AND (user_group_id = v_student_group_id OR user_group_id IS NULL)
  LIMIT 1;

  IF v_admin_id IS NOT NULL AND v_admin_id != NEW.updated_by THEN
    PERFORM upsert_aggregated_notification(
      v_admin_id,
      'PAEE Atualizado',
      'O PAEE do estudante ' || v_student_name || ' foi atualizado',
      'paee_updated',
      'paee',
      NEW.id,
      v_module_number,
      v_module_name
    );
  END IF;

  -- Notificar CLAI
  SELECT user_id INTO v_clai_id
  FROM user_profiles
  WHERE profile_id = (SELECT id FROM permission_profiles WHERE name = 'CLAI')
    AND user_group_id = v_student_group_id
  LIMIT 1;

  IF v_clai_id IS NOT NULL AND v_clai_id != NEW.updated_by THEN
    PERFORM upsert_aggregated_notification(
      v_clai_id,
      'PAEE Atualizado',
      'O PAEE do estudante ' || v_student_name || ' foi atualizado',
      'paee_updated',
      'paee',
      NEW.id,
      v_module_number,
      v_module_name
    );
  END IF;

  -- Notificar Coordenador (se houver curso associado)
  IF NEW.course_id IS NOT NULL THEN
    SELECT c.coordenador_id INTO v_coordinator_id
    FROM courses c
    WHERE c.id = NEW.course_id;

    IF v_coordinator_id IS NOT NULL AND v_coordinator_id != NEW.updated_by THEN
      PERFORM upsert_aggregated_notification(
        v_coordinator_id,
        'PAEE Atualizado',
        'O PAEE do estudante ' || v_student_name || ' foi atualizado',
        'paee_updated',
        'paee',
        NEW.id,
        v_module_number,
        v_module_name
      );
    END IF;
  END IF;

  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- 7. Recriar triggers
DROP TRIGGER IF EXISTS trigger_notify_pei_updated ON peis;
CREATE TRIGGER trigger_notify_pei_updated
  AFTER UPDATE ON peis
  FOR EACH ROW
  WHEN (OLD.* IS DISTINCT FROM NEW.*)
  EXECUTE FUNCTION notify_pei_updated();

DROP TRIGGER IF EXISTS trigger_notify_paee_updated ON paees;
CREATE TRIGGER trigger_notify_paee_updated
  AFTER UPDATE ON paees
  FOR EACH ROW
  WHEN (OLD.* IS DISTINCT FROM NEW.*)
  EXECUTE FUNCTION notify_paee_updated();

-- ========================================
-- COMENTÁRIOS FINAIS
-- ========================================
COMMENT ON COLUMN notifications.metadata IS 'Metadata JSONB contendo module_number, module_name, aggregated_notifications array e changes_count';
COMMENT ON FUNCTION upsert_aggregated_notification IS 'Agrega notificações de atualização de documentos em janela de 5 minutos, evitando spam';
COMMENT ON FUNCTION get_module_name IS 'Retorna nome legível do módulo baseado no tipo de documento e número do módulo';