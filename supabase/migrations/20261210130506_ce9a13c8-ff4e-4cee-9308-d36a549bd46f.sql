CREATE OR REPLACE FUNCTION public.user_has_dependencies(user_uuid uuid)
 RETURNS jsonb
 LANGUAGE plpgsql
 STABLE SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_paee int; v_pei int; v_pea int; v_rai int;
  v_paee_mod int; v_pei_mod int; v_pea_mod int; v_rai_mod int;
  v_other int; v_students jsonb;
BEGIN
  IF NOT public.is_self_or_privileged(user_uuid)
     AND NOT public.user_has_permission(auth.uid(), 'delete_user'::permission_type) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;

  SELECT count(*) INTO v_paee FROM paees WHERE student_id = user_uuid OR created_by = user_uuid;
  SELECT count(*) INTO v_pei FROM peis WHERE coordinator_id = user_uuid OR created_by = user_uuid;
  SELECT count(*) INTO v_pea FROM peas WHERE teacher_id = user_uuid OR created_by = user_uuid;
  SELECT count(*) INTO v_rai FROM rais WHERE created_by = user_uuid;
  SELECT count(*) INTO v_paee_mod FROM paee_modules WHERE last_updated_by = user_uuid;
  SELECT count(*) INTO v_pei_mod FROM pei_modules WHERE last_updated_by = user_uuid;
  SELECT count(*) INTO v_pea_mod FROM pea_modules WHERE last_updated_by = user_uuid;
  SELECT count(*) INTO v_rai_mod FROM rai_modules WHERE last_updated_by = user_uuid;
  SELECT
    (SELECT count(*) FROM pei_disciplines WHERE created_by = user_uuid) +
    (SELECT count(*) FROM activation_codes WHERE created_by = user_uuid) +
    (SELECT count(*) FROM deadline_alerts WHERE responsavel_id = user_uuid OR coordenador_id = user_uuid) +
    (SELECT count(*) FROM pea_rai_comments WHERE user_id = user_uuid) +
    (SELECT count(*) FROM paee_authorization_history WHERE authorized_by = user_uuid) +
    (SELECT count(*) FROM pei_discipline_removal_log WHERE removed_by = user_uuid) +
    (SELECT count(*) FROM password_recovery_requests WHERE handled_by = user_uuid) +
    (SELECT count(*) FROM paee_authorization_requests WHERE user_uuid IN (requested_by, responded_by, confirmed_by, cancelled_by)) +
    (SELECT count(*) FROM notifications WHERE archived_by = user_uuid)
  INTO v_other;

  SELECT COALESCE(jsonb_agg(DISTINCT s.name), '[]'::jsonb) INTO v_students FROM (
    SELECT u.name FROM paee_modules m JOIN paees p ON p.id = m.paee_id JOIN users u ON u.id = p.student_id WHERE m.last_updated_by = user_uuid
    UNION SELECT u.name FROM pei_modules m JOIN peis pe ON pe.id = m.pei_id JOIN paees p ON p.id = pe.paee_id JOIN users u ON u.id = p.student_id WHERE m.last_updated_by = user_uuid
    UNION SELECT u.name FROM pea_modules m JOIN peas a ON a.id = m.pea_id JOIN pei_disciplines d ON d.id = a.pei_discipline_id JOIN peis pe ON pe.id = d.pei_id JOIN paees p ON p.id = pe.paee_id JOIN users u ON u.id = p.student_id WHERE m.last_updated_by = user_uuid
    UNION SELECT u.name FROM rai_modules m JOIN rais r ON r.id = m.rai_id JOIN peas a ON a.id = r.pea_id JOIN pei_disciplines d ON d.id = a.pei_discipline_id JOIN peis pe ON pe.id = d.pei_id JOIN paees p ON p.id = pe.paee_id JOIN users u ON u.id = p.student_id WHERE m.last_updated_by = user_uuid
  ) s;

  RETURN jsonb_build_object(
    'has_dependencies', (v_paee + v_pei + v_pea + v_rai + v_paee_mod + v_pei_mod + v_pea_mod + v_rai_mod + v_other) > 0,
    'paee_count', v_paee, 'pei_count', v_pei, 'pea_count', v_pea, 'rai_count', v_rai,
    'paee_module_count', v_paee_mod, 'pei_module_count', v_pei_mod,
    'pea_module_count', v_pea_mod, 'rai_module_count', v_rai_mod,
    'other_history_count', v_other,
    'module_students', v_students,
    'discipline_count', (SELECT count(*) FROM user_disciplines WHERE user_id = user_uuid),
    'bond_count', (SELECT count(*) FROM user_bonds WHERE user_id = user_uuid)
  );
END;
$function$;