-- helper: current app user id
CREATE OR REPLACE FUNCTION public.current_app_user_id() RETURNS uuid
LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT COALESCE((SELECT id FROM users WHERE email = auth.jwt() ->> 'email' LIMIT 1), auth.uid())
$$;
REVOKE EXECUTE ON FUNCTION public.current_app_user_id() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.current_app_user_id() TO authenticated, service_role;

-- 1. Delete functions: rename and wrap with authorization
ALTER FUNCTION public.delete_pei(uuid) RENAME TO delete_pei_unguarded;
ALTER FUNCTION public.delete_paee(text) RENAME TO delete_paee_unguarded;
ALTER FUNCTION public.delete_paee(text, boolean) RENAME TO delete_paee_unguarded;
REVOKE EXECUTE ON FUNCTION public.delete_pei_unguarded(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_paee_unguarded(text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.delete_paee_unguarded(text, boolean) FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.delete_pei(pei_id_param uuid) RETURNS json
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT (
       is_system_admin(auth.uid())
       OR (user_has_permission(current_app_user_id(), 'delete_pei') AND user_can_edit_pei(pei_id_param))) THEN
    RETURN json_build_object('success', false, 'error', 'Acesso negado');
  END IF;
  RETURN delete_pei_unguarded(pei_id_param);
END $$;

CREATE OR REPLACE FUNCTION public.delete_paee(paee_id_param text, force_delete_peis boolean DEFAULT false) RETURNS json
LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE v uuid;
BEGIN
  BEGIN v := paee_id_param::uuid; EXCEPTION WHEN invalid_text_representation THEN
    RETURN json_build_object('success', false, 'error', 'ID inválido: não é um UUID válido'); END;
  IF auth.uid() IS NULL OR NOT (
       is_system_admin(auth.uid())
       OR (user_has_permission(current_app_user_id(), 'delete_paee') AND user_can_view_paee(v))) THEN
    RETURN json_build_object('success', false, 'error', 'Acesso negado');
  END IF;
  RETURN delete_paee_unguarded(paee_id_param, force_delete_peis);
END $$;
REVOKE EXECUTE ON FUNCTION public.delete_pei(uuid) FROM PUBLIC, anon;
REVOKE EXECUTE ON FUNCTION public.delete_paee(text, boolean) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_pei(uuid) TO authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.delete_paee(text, boolean) TO authenticated, service_role;

-- 2. Read RPCs
ALTER FUNCTION public.get_peas_by_paee_id(uuid) RENAME TO get_peas_by_paee_id_unguarded;
ALTER FUNCTION public.get_pei_with_peas_and_rais(uuid, text) RENAME TO get_pei_with_peas_and_rais_unguarded;
ALTER FUNCTION public.get_rai_full_data_by_id(uuid) RENAME TO get_rai_full_data_by_id_unguarded;
ALTER FUNCTION public.detect_permission_inconsistencies() RENAME TO detect_permission_inconsistencies_unguarded;
REVOKE EXECUTE ON FUNCTION public.get_peas_by_paee_id_unguarded(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_pei_with_peas_and_rais_unguarded(uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_rai_full_data_by_id_unguarded(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.detect_permission_inconsistencies_unguarded() FROM PUBLIC, anon, authenticated;

CREATE OR REPLACE FUNCTION public.get_peas_by_paee_id(p_paee_id uuid)
RETURNS TABLE(pea_id uuid, pea_status text, pea_teacher_id uuid, pea_pei_discipline_id uuid, pea_created_at timestamptz, pea_updated_at timestamptz, pea_periodicidade_avaliacao text, pea_prazo_conclusao date, teacher_id uuid, teacher_name text, teacher_email text, discipline_id uuid, discipline_name text, pei_id uuid, course_id uuid, course_name text, school_year integer, school_semester text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT COALESCE(user_can_view_paee(p_paee_id), false) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  RETURN QUERY SELECT * FROM get_peas_by_paee_id_unguarded(p_paee_id);
END $$;

CREATE OR REPLACE FUNCTION public.get_pei_with_peas_and_rais(p_paee_id uuid, user_email text)
RETURNS jsonb LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF NOT COALESCE(user_can_view_paee(p_paee_id), false) THEN RAISE EXCEPTION 'Acesso negado'; END IF;
  RETURN get_pei_with_peas_and_rais_unguarded(p_paee_id, auth.jwt() ->> 'email');
END $$;

CREATE OR REPLACE FUNCTION public.get_rai_full_data_by_id(p_rai_id uuid)
RETURNS TABLE(rai_id uuid, pea_id uuid, rai_status text, prazo_conclusao date, rai_created_at timestamptz, pea_id_full uuid, teacher_id uuid, pei_discipline_id uuid, discipline_id uuid, discipline_name text, pei_id uuid, school_year integer, school_semester text, turno text, course_id uuid, course_period_id uuid, paee_id uuid, course_name text, period_number integer, period_type text, student_id uuid, student_name text, student_identifier text, teacher_name text, teacher_email text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT (
       COALESCE(is_administracao_geral_member(), false)
       OR COALESCE(can_view_rai(p_rai_id, current_app_user_id()), false)) THEN
    RAISE EXCEPTION 'Acesso negado';
  END IF;
  RETURN QUERY SELECT * FROM get_rai_full_data_by_id_unguarded(p_rai_id);
END $$;

CREATE OR REPLACE FUNCTION public.detect_permission_inconsistencies()
RETURNS TABLE(user_id uuid, user_email text, user_name text, inconsistency_type text, description text, severity text)
LANGUAGE plpgsql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
BEGIN
  IF auth.uid() IS NULL OR NOT COALESCE(is_administracao_geral_admin(auth.uid()), false) THEN
    RAISE EXCEPTION 'Acesso negado: apenas administradores podem acessar este relatório';
  END IF;
  RETURN QUERY SELECT * FROM detect_permission_inconsistencies_unguarded();
END $$;

REVOKE EXECUTE ON FUNCTION public.get_peas_by_paee_id(uuid), public.get_pei_with_peas_and_rais(uuid, text), public.get_rai_full_data_by_id(uuid), public.detect_permission_inconsistencies() FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_peas_by_paee_id(uuid), public.get_pei_with_peas_and_rais(uuid, text), public.get_rai_full_data_by_id(uuid), public.detect_permission_inconsistencies() TO authenticated, service_role;

-- 3. Oracle functions not used by policies or the app: no client execution
REVOKE EXECUTE ON FUNCTION public.debug_paee_permissions(uuid) FROM PUBLIC, anon, authenticated;
CREATE OR REPLACE FUNCTION public.is_system_admin(_user_email text)
 RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $function$
  SELECT COALESCE(c.is_system_admin, false)
  FROM auth.users u LEFT JOIN user_roles_cache c ON c.user_id = u.id
  WHERE u.email = _user_email
    AND (coalesce(auth.role(), '') NOT IN ('anon','authenticated')
         OR lower(_user_email) = lower(auth.jwt() ->> 'email')
         OR COALESCE((SELECT rc.is_system_admin FROM user_roles_cache rc WHERE rc.user_id = auth.uid()), false))
$function$;
REVOKE EXECUTE ON FUNCTION public.is_system_admin(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_system_admin(text) TO authenticated, service_role;
REVOKE EXECUTE ON FUNCTION public.get_user_group_id(text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_user_group_ids(uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.create_missing_peas() FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_create_pei(uuid, uuid, text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_create_pei_v2(text, uuid, uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.is_group_admin(text, uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.get_user_id_by_email(text) FROM PUBLIC, anon, authenticated;

-- 4. get_user_permissions: only own permissions (or admin / server)
CREATE OR REPLACE FUNCTION public.get_user_permissions(_user_email text)
RETURNS TABLE(permission text) LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT DISTINCT p.permission::text
  FROM users u
  JOIN user_profiles up ON up.user_id = u.id
  JOIN permissions p ON p.profile_id = up.profile_id
  WHERE u.email = _user_email
    AND (coalesce(auth.role(), '') NOT IN ('anon','authenticated')
         OR lower(_user_email) = lower(auth.jwt() ->> 'email')
         OR is_system_admin(auth.uid()))
$$;
REVOKE EXECUTE ON FUNCTION public.get_user_permissions(text) FROM PUBLIC, anon;

-- 5. has_role: only about self (or admin / server)
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT (coalesce(auth.role(), '') NOT IN ('anon','authenticated') OR _user_id = auth.uid()
          OR COALESCE((SELECT c.is_system_admin FROM user_roles_cache c WHERE c.user_id = auth.uid()), false))
  AND COALESCE((SELECT _role = ANY(c.roles) FROM user_roles_cache c WHERE c.user_id = _user_id), false)
  AND NOT EXISTS (
    SELECT 1 FROM users u
    WHERE (u.id = _user_id OR u.email = (SELECT au.email FROM auth.users au WHERE au.id = _user_id))
      AND u.active = false)
$$;
-- anon keeps EXECUTE (policies without TO clause); guard above returns false for anon.

-- 6. Deactivated accounts cannot view PAEEs
CREATE OR REPLACE FUNCTION public.user_can_view_paee(paee_uuid uuid)
 RETURNS boolean LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE v_user_id uuid; v_paee_group_id uuid;
BEGIN
  v_user_id := auth.uid();
  IF v_user_id IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM users u WHERE (u.id = v_user_id OR u.email = auth.jwt() ->> 'email') AND u.active = false) THEN
    RETURN false;
  END IF;
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN RETURN true; END IF;
  SELECT group_id INTO v_paee_group_id FROM paees WHERE id = paee_uuid;
  IF v_paee_group_id IS NULL THEN RETURN false; END IF;
  IF EXISTS (SELECT 1 FROM paees WHERE id = paee_uuid AND student_id = v_user_id) THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM paees pa JOIN users u ON pa.student_id = u.id
             WHERE pa.id = paee_uuid AND u.responsible_id = v_user_id) THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM user_profiles up JOIN profiles p ON up.profile_id = p.id
             WHERE up.user_id = v_user_id AND p.group_id = v_paee_group_id
               AND p.name IN ('Administradores','CLAI')) THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM paees pa JOIN users s ON pa.student_id = s.id
             JOIN user_bonds ub ON s.id = ub.user_id JOIN courses c ON ub.course_id = c.id
             WHERE pa.id = paee_uuid AND c.coordenador_id = v_user_id AND ub.active = true) THEN RETURN true; END IF;
  IF EXISTS (SELECT 1 FROM paees pa JOIN peis pei ON pei.paee_id = pa.id
             JOIN pei_disciplines pd ON pd.pei_id = pei.id JOIN peas pea ON pea.pei_discipline_id = pd.id
             WHERE pa.id = paee_uuid AND pea.teacher_id = v_user_id
               AND COALESCE(pa.authorization_status, 'authorized') = 'authorized') THEN RETURN true; END IF;
  RETURN false;
END; $function$;

-- 7. PEI sign-off role reflects the signer's real role
CREATE OR REPLACE FUNCTION public.save_pei_module_secure(p_pei_id uuid, p_module_number integer, p_module_data jsonb, p_completed boolean)
 RETURNS pei_modules LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $function$
DECLARE
  v_user_id UUID := auth.uid();
  v_row public.pei_modules;
  v_existing jsonb; v_sigs jsonb; v_data jsonb; v_me record; v_role text;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Usuário não autenticado'; END IF;
  IF NOT user_can_edit_pei(p_pei_id) THEN RAISE EXCEPTION 'Usuário não tem permissão para editar este PEI'; END IF;

  SELECT module_data INTO v_existing FROM pei_modules WHERE pei_id = p_pei_id AND module_number = p_module_number;
  v_sigs := COALESCE(v_existing -> 'assinaturas', '[]'::jsonb);
  IF jsonb_typeof(v_sigs) <> 'array' THEN v_sigs := '[]'::jsonb; END IF;
  v_data := COALESCE(p_module_data, '{}'::jsonb) - 'assinaturas' - 'data_conclusao' - 'concluido_por';

  IF p_completed THEN
    SELECT id, name, email INTO v_me FROM users WHERE email = auth.jwt() ->> 'email' LIMIT 1;
    IF EXISTS (SELECT 1 FROM peis pe JOIN courses c ON c.id = pe.course_id
               WHERE pe.id = p_pei_id AND c.coordenador_id IN (COALESCE(v_me.id, v_user_id), v_user_id)) THEN
      v_role := 'coordenador';
    ELSE
      v_role := 'administrador';
    END IF;
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_sigs) s WHERE s ->> 'user_id' = COALESCE(v_me.id, v_user_id)::text) THEN
      v_sigs := v_sigs || jsonb_build_array(jsonb_build_object(
        'user_id', COALESCE(v_me.id, v_user_id), 'user_name', v_me.name, 'user_email', v_me.email,
        'role', v_role, 'signed_at', now()));
    END IF;
    v_data := v_data || jsonb_build_object('assinaturas', v_sigs, 'data_conclusao', now(), 'concluido_por', v_me.name);
  ELSIF v_existing IS NOT NULL THEN
    IF v_existing ? 'assinaturas' THEN v_data := v_data || jsonb_build_object('assinaturas', v_sigs); END IF;
    IF v_existing ? 'data_conclusao' THEN v_data := v_data || jsonb_build_object('data_conclusao', v_existing -> 'data_conclusao'); END IF;
    IF v_existing ? 'concluido_por' THEN v_data := v_data || jsonb_build_object('concluido_por', v_existing -> 'concluido_por'); END IF;
  END IF;

  INSERT INTO public.pei_modules (pei_id, module_number, module_data, completed, last_updated_by)
  VALUES (p_pei_id, p_module_number, v_data, p_completed, v_user_id)
  ON CONFLICT (pei_id, module_number) DO UPDATE SET
    module_data = EXCLUDED.module_data, completed = EXCLUDED.completed,
    last_updated_by = v_user_id, updated_at = NOW()
  RETURNING * INTO v_row;
  RETURN v_row;
END; $function$;

-- 8. No self-assignment as teacher (except system admins)
DROP POLICY IF EXISTS user_disciplines_insert ON public.user_disciplines;
CREATE POLICY user_disciplines_insert ON public.user_disciplines FOR INSERT TO authenticated
  WITH CHECK (user_can_manage_user_discipline(auth.uid(), discipline_id)
              AND (user_id IS DISTINCT FROM auth.uid() OR is_system_admin(auth.uid())));
DROP POLICY IF EXISTS user_disciplines_update ON public.user_disciplines;
CREATE POLICY user_disciplines_update ON public.user_disciplines FOR UPDATE TO authenticated
  USING (user_can_manage_user_discipline(auth.uid(), discipline_id))
  WITH CHECK (user_can_manage_user_discipline(auth.uid(), discipline_id)
              AND (user_id IS DISTINCT FROM auth.uid() OR is_system_admin(auth.uid())));