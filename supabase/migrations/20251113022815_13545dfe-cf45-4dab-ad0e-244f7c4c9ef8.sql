-- ============================================
-- TRIGGER: Notificações automáticas de remoção de disciplinas
-- ============================================

CREATE OR REPLACE FUNCTION public.notify_discipline_removal()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_coordinator_id UUID;
  v_coordinator_name TEXT;
  v_remover_name TEXT;
  v_pea_teacher_id UUID;
  v_pea_teacher_name TEXT;
  v_course_name TEXT;
  v_student_name TEXT;
BEGIN
  -- Buscar dados do coordenador do PEI e informações do curso/estudante
  SELECT 
    pei.coordinator_id,
    coord.name,
    c.name,
    st.name
  INTO 
    v_coordinator_id,
    v_coordinator_name,
    v_course_name,
    v_student_name
  FROM peis pei
  LEFT JOIN users coord ON coord.id = pei.coordinator_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN paees pa ON pa.id = pei.paee_id
  LEFT JOIN users st ON st.id = pa.student_id
  WHERE pei.id = NEW.pei_id;
  
  -- Buscar nome de quem removeu
  SELECT name INTO v_remover_name
  FROM users WHERE id = NEW.removed_by;
  
  -- Se tinha PEA, buscar dados do professor
  IF NEW.had_pea THEN
    v_pea_teacher_id := NEW.pea_teacher_id;
    SELECT name INTO v_pea_teacher_name 
    FROM users WHERE id = v_pea_teacher_id;
  END IF;
  
  -- ========================================
  -- NOTIFICAR COORDENADOR
  -- ========================================
  IF v_coordinator_id IS NOT NULL AND v_coordinator_id != NEW.removed_by THEN
    INSERT INTO notifications (
      user_id, type, title, message, 
      document_type, document_id, read
    )
    VALUES (
      v_coordinator_id,
      'discipline_removed',
      'Disciplina removida do PEI',
      format(
        '%s removeu a disciplina "%s" do PEI de %s%s. Motivo: %s',
        COALESCE(v_remover_name, 'Administrador'),
        NEW.discipline_name,
        COALESCE(v_student_name, 'estudante'),
        CASE WHEN NEW.had_pea THEN format(' (tinha PEA com status: %s)', NEW.pea_status) ELSE '' END,
        LEFT(NEW.removal_reason, 100)
      ),
      'pei',
      NEW.pei_id,
      false
    );
    
    RAISE NOTICE 'Notificação enviada ao coordenador: %', v_coordinator_name;
  END IF;
  
  -- ========================================
  -- NOTIFICAR DOCENTE (se tinha PEA)
  -- ========================================
  IF v_pea_teacher_id IS NOT NULL AND v_pea_teacher_id != NEW.removed_by THEN
    INSERT INTO notifications (
      user_id, type, title, message,
      document_type, document_id, read
    )
    VALUES (
      v_pea_teacher_id,
      'pea_removed',
      format('Seu PEA em "%s" foi removido', NEW.discipline_name),
      format(
        'O PEA (status: %s) foi removido do PEI de %s porque: %s. Responsável: %s',
        COALESCE(NEW.pea_status, 'N/A'),
        COALESCE(v_student_name, 'estudante'),
        LEFT(NEW.removal_reason, 100),
        COALESCE(v_remover_name, 'Administrador')
      ),
      'pei',
      NEW.pei_id,
      false
    );
    
    RAISE NOTICE 'Notificação enviada ao docente: %', v_pea_teacher_name;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger
DROP TRIGGER IF EXISTS trigger_notify_discipline_removal ON pei_discipline_removal_log;

CREATE TRIGGER trigger_notify_discipline_removal
AFTER INSERT ON pei_discipline_removal_log
FOR EACH ROW
EXECUTE FUNCTION notify_discipline_removal();

COMMENT ON FUNCTION notify_discipline_removal IS 
'Envia notificações automáticas quando disciplinas com PEA/RAI são removidas de um PEI';

COMMENT ON TRIGGER trigger_notify_discipline_removal ON pei_discipline_removal_log IS
'Dispara notificações para coordenadores e docentes quando disciplinas são removidas';