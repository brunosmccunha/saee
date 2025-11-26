-- =========================================
-- FUNÇÃO: sync_pei_module8_disciplines
-- Sincroniza disciplinas do módulo 8 do PEI
-- Remove em cascata PEAs/RAIs e notifica professores
-- =========================================

CREATE OR REPLACE FUNCTION public.sync_pei_module8_disciplines(
  p_pei_id uuid,
  p_discipline_ids uuid[],
  p_removed_by uuid,
  p_removal_reason text
)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_removed_count int := 0;
  v_added_count int := 0;
  v_removed_disciplines jsonb := '[]'::jsonb;
  v_student_name text;
  v_teacher_notification record;
BEGIN
  -- Validação: permissão para editar PEI
  IF NOT user_can_edit_pei(p_pei_id) THEN
    RAISE EXCEPTION 'Sem permissão para editar este PEI';
  END IF;

  -- Buscar nome do estudante para notificações
  SELECT u.name INTO v_student_name
  FROM peis pe
  JOIN paees pa ON pa.id = pe.paee_id
  JOIN users u ON u.id = pa.student_id
  WHERE pe.id = p_pei_id;

  -- 1. Identificar disciplinas a REMOVER e capturar dados antes de deletar
  WITH to_remove AS (
    SELECT 
      pd.id as pei_discipline_id,
      pd.discipline_id, 
      d.name as discipline_name,
      pea.id as pea_id, 
      pea.status as pea_status,
      pea.teacher_id,
      ut.name as teacher_name,
      rai.id as rai_id, 
      rai.status as rai_status
    FROM pei_disciplines pd
    LEFT JOIN disciplines d ON d.id = pd.discipline_id
    LEFT JOIN peas pea ON pea.pei_discipline_id = pd.id
    LEFT JOIN users ut ON ut.id = pea.teacher_id
    LEFT JOIN rais rai ON rai.pea_id = pea.id
    WHERE pd.pei_id = p_pei_id
      AND NOT (pd.discipline_id = ANY(p_discipline_ids))
  )
  SELECT jsonb_agg(jsonb_build_object(
    'pei_discipline_id', pei_discipline_id,
    'discipline_id', discipline_id,
    'discipline_name', discipline_name,
    'had_pea', pea_id IS NOT NULL,
    'pea_status', pea_status,
    'teacher_id', teacher_id,
    'teacher_name', teacher_name,
    'had_rai', rai_id IS NOT NULL,
    'rai_status', rai_status
  ))
  INTO v_removed_disciplines
  FROM to_remove;

  -- 2. Criar notificações para professores ANTES de deletar
  IF v_removed_disciplines IS NOT NULL THEN
    FOR v_teacher_notification IN 
      SELECT DISTINCT
        (item->>'teacher_id')::uuid as teacher_id,
        item->>'teacher_name' as teacher_name,
        item->>'discipline_name' as discipline_name
      FROM jsonb_array_elements(v_removed_disciplines) AS item
      WHERE item->>'teacher_id' IS NOT NULL
    LOOP
      -- Notificar professor que sua disciplina foi removida
      INSERT INTO notifications (
        user_id,
        type,
        title,
        message,
        document_type,
        document_id,
        metadata
      ) VALUES (
        v_teacher_notification.teacher_id,
        'discipline_removed',
        'Disciplina removida do PEI',
        format(
          'Sua disciplina "%s" foi removida do PEI do estudante %s. Justificativa: %s',
          v_teacher_notification.discipline_name,
          v_student_name,
          COALESCE(p_removal_reason, 'Não informada')
        ),
        'pei',
        p_pei_id,
        jsonb_build_object(
          'discipline_name', v_teacher_notification.discipline_name,
          'student_name', v_student_name,
          'removal_reason', p_removal_reason,
          'removed_by', p_removed_by
        )
      );
    END LOOP;
  END IF;

  -- 3. Deletar pei_disciplines (CASCADE deleta peas e rais automaticamente)
  DELETE FROM pei_disciplines pd
  WHERE pd.pei_id = p_pei_id
    AND NOT (pd.discipline_id = ANY(p_discipline_ids));
  
  GET DIAGNOSTICS v_removed_count = ROW_COUNT;

  -- 4. Adicionar novas disciplinas (que ainda não existem)
  INSERT INTO pei_disciplines (pei_id, discipline_id, needs_adaptation, created_by)
  SELECT p_pei_id, unnest, true, p_removed_by
  FROM unnest(p_discipline_ids)
  WHERE unnest NOT IN (
    SELECT discipline_id FROM pei_disciplines WHERE pei_id = p_pei_id
  )
  ON CONFLICT (pei_id, discipline_id) DO NOTHING;
  
  GET DIAGNOSTICS v_added_count = ROW_COUNT;

  -- 5. Registrar log de remoção para disciplinas com PEA/RAI
  IF v_removed_count > 0 AND v_removed_disciplines IS NOT NULL THEN
    INSERT INTO pei_discipline_removal_log (
      pei_id, 
      removed_by, 
      removal_reason, 
      discipline_id, 
      discipline_name,
      had_pea, 
      pea_status,
      pea_teacher_id,
      pea_teacher_name, 
      had_rai, 
      rai_status
    )
    SELECT 
      p_pei_id,
      p_removed_by,
      p_removal_reason,
      (item->>'discipline_id')::uuid,
      item->>'discipline_name',
      (item->>'had_pea')::boolean,
      item->>'pea_status',
      (item->>'teacher_id')::uuid,
      item->>'teacher_name',
      (item->>'had_rai')::boolean,
      item->>'rai_status'
    FROM jsonb_array_elements(COALESCE(v_removed_disciplines, '[]'::jsonb)) AS item
    WHERE (item->>'had_pea')::boolean OR (item->>'had_rai')::boolean;
  END IF;

  -- 6. Retornar resultado
  RETURN jsonb_build_object(
    'removed_count', v_removed_count,
    'added_count', v_added_count,
    'removed_disciplines', COALESCE(v_removed_disciplines, '[]'::jsonb)
  );
END;
$$;