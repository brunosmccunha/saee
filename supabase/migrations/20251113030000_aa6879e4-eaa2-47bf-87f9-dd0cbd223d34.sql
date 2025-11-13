-- ============================================
-- FASE 1: SISTEMA COMPLETO DE NOTIFICAÇÕES
-- ============================================

-- ============================================
-- 1.1. TRIGGER: Notificar criação de PAEE
-- ============================================
CREATE OR REPLACE FUNCTION notify_paee_created()
RETURNS TRIGGER AS $$
DECLARE
  v_group_id UUID;
  v_student_name TEXT;
  v_admin_user RECORD;
BEGIN
  v_group_id := NEW.group_id;
  
  -- Buscar nome do estudante
  SELECT name INTO v_student_name
  FROM users WHERE id = NEW.student_id;
  
  -- Notificar Administradores e CLAI do grupo
  FOR v_admin_user IN
    SELECT DISTINCT up.user_id
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = v_group_id
      AND p.name IN ('Administradores', 'CLAI')
      AND up.user_id != COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::uuid)
  LOOP
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_admin_user.user_id,
      'paee_created',
      'Novo PAEE Criado',
      format('Um novo PAEE foi criado para o estudante %s.', v_student_name),
      'paee',
      NEW.id
    );
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Criar trigger se não existir
DROP TRIGGER IF EXISTS trigger_notify_paee_created ON paees;
CREATE TRIGGER trigger_notify_paee_created
AFTER INSERT ON paees
FOR EACH ROW
EXECUTE FUNCTION notify_paee_created();

-- ============================================
-- 1.3. TRIGGER: Notificar criação de PEI
-- ============================================
CREATE OR REPLACE FUNCTION notify_pei_created()
RETURNS TRIGGER AS $$
DECLARE
  v_group_id UUID;
  v_student_name TEXT;
  v_course_name TEXT;
  v_admin_user RECORD;
  v_discipline_record RECORD;
  v_teacher_record RECORD;
BEGIN
  -- Buscar group_id, nome do estudante e curso
  SELECT pa.group_id, u.name, c.name
  INTO v_group_id, v_student_name, v_course_name
  FROM paees pa
  JOIN users u ON u.id = pa.student_id
  LEFT JOIN courses c ON c.id = NEW.course_id
  WHERE pa.id = NEW.paee_id;
  
  -- 1. Notificar Administradores e CLAI do grupo
  FOR v_admin_user IN
    SELECT DISTINCT up.user_id
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = v_group_id
      AND p.name IN ('Administradores', 'CLAI')
      AND up.user_id != COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::uuid)
  LOOP
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_admin_user.user_id,
      'pei_created',
      'Novo PEI Criado',
      format('Um novo PEI foi criado para o estudante %s do curso %s.', v_student_name, COALESCE(v_course_name, 'sem curso')),
      'pei',
      NEW.id
    );
  END LOOP;
  
  -- 2. Notificar coordenador do curso (se houver)
  IF NEW.coordinator_id IS NOT NULL AND NEW.coordinator_id != COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::uuid) THEN
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      NEW.coordinator_id,
      'pei_created',
      'Novo PEI Criado',
      format('Um novo PEI foi criado para o estudante %s no seu curso %s.', v_student_name, COALESCE(v_course_name, 'sem curso')),
      'pei',
      NEW.id
    );
  END IF;
  
  -- 3. Notificar docentes das disciplinas selecionadas
  -- Aguardar um pouco pois disciplinas são inseridas logo após o PEI
  PERFORM pg_sleep(0.5);
  
  FOR v_discipline_record IN
    SELECT pd.discipline_id, d.name as discipline_name
    FROM pei_disciplines pd
    LEFT JOIN disciplines d ON d.id = pd.discipline_id
    WHERE pd.pei_id = NEW.id
  LOOP
    FOR v_teacher_record IN
      SELECT DISTINCT ud.user_id
      FROM user_disciplines ud
      WHERE ud.discipline_id = v_discipline_record.discipline_id
        AND ud.active = true
        AND ud.user_id != COALESCE(NEW.created_by, '00000000-0000-0000-0000-000000000000'::uuid)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        v_teacher_record.user_id,
        'pei_created',
        'Novo PEI - Disciplina Atribuída',
        format('Um PEI foi criado incluindo sua disciplina %s para o estudante %s.', 
          COALESCE(v_discipline_record.discipline_name, 'sem nome'), 
          v_student_name),
        'pei',
        NEW.id
      );
    END LOOP;
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Criar trigger se não existir
DROP TRIGGER IF EXISTS trigger_notify_pei_created ON peis;
CREATE TRIGGER trigger_notify_pei_created
AFTER INSERT ON peis
FOR EACH ROW
EXECUTE FUNCTION notify_pei_created();

-- ============================================
-- 1.4. TRIGGER: Notificar atualização de PEI
-- ============================================
CREATE OR REPLACE FUNCTION notify_pei_updated()
RETURNS TRIGGER AS $$
DECLARE
  v_group_id UUID;
  v_student_name TEXT;
  v_course_name TEXT;
  v_pei_id UUID;
  v_admin_user RECORD;
  v_discipline_record RECORD;
  v_teacher_record RECORD;
  v_coordinator_id UUID;
BEGIN
  -- Buscar PEI ID
  SELECT pei_id INTO v_pei_id FROM pei_modules WHERE id = NEW.id;
  
  -- Buscar group_id, nome do estudante, curso e coordenador
  SELECT pa.group_id, u.name, c.name, p.coordinator_id
  INTO v_group_id, v_student_name, v_course_name, v_coordinator_id
  FROM peis p
  JOIN paees pa ON pa.id = p.paee_id
  JOIN users u ON u.id = pa.student_id
  LEFT JOIN courses c ON c.id = p.course_id
  WHERE p.id = v_pei_id;
  
  -- 1. Notificar Administradores e CLAI do grupo
  FOR v_admin_user IN
    SELECT DISTINCT up.user_id
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.group_id = v_group_id
      AND p.name IN ('Administradores', 'CLAI')
      AND up.user_id != COALESCE(NEW.last_updated_by, '00000000-0000-0000-0000-000000000000'::uuid)
  LOOP
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_admin_user.user_id,
      'pei_updated',
      'PEI Atualizado',
      format('O PEI do estudante %s foi atualizado.', v_student_name),
      'pei',
      v_pei_id
    );
  END LOOP;
  
  -- 2. Notificar coordenador
  IF v_coordinator_id IS NOT NULL AND v_coordinator_id != COALESCE(NEW.last_updated_by, '00000000-0000-0000-0000-000000000000'::uuid) THEN
    INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
    VALUES (
      v_coordinator_id,
      'pei_updated',
      'PEI Atualizado',
      format('O PEI do estudante %s foi atualizado.', v_student_name),
      'pei',
      v_pei_id
    );
  END IF;
  
  -- 3. Notificar docentes
  FOR v_discipline_record IN
    SELECT pd.discipline_id
    FROM pei_disciplines pd
    WHERE pd.pei_id = v_pei_id
  LOOP
    FOR v_teacher_record IN
      SELECT DISTINCT ud.user_id
      FROM user_disciplines ud
      WHERE ud.discipline_id = v_discipline_record.discipline_id
        AND ud.active = true
        AND ud.user_id != COALESCE(NEW.last_updated_by, '00000000-0000-0000-0000-000000000000'::uuid)
    LOOP
      INSERT INTO notifications (user_id, type, title, message, document_type, document_id)
      VALUES (
        v_teacher_record.user_id,
        'pei_updated',
        'PEI Atualizado',
        format('O PEI do estudante %s foi atualizado.', v_student_name),
        'pei',
        v_pei_id
      );
    END LOOP;
  END LOOP;
  
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Criar trigger se não existir
DROP TRIGGER IF EXISTS trigger_notify_pei_updated ON pei_modules;
CREATE TRIGGER trigger_notify_pei_updated
AFTER UPDATE ON pei_modules
FOR EACH ROW
WHEN (NEW.module_data IS DISTINCT FROM OLD.module_data)
EXECUTE FUNCTION notify_pei_updated();