CREATE OR REPLACE FUNCTION public.delete_permission_group(p_group_id uuid)
RETURNS jsonb LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_uid uuid := auth.uid();
  v_email text := auth.jwt() ->> 'email';
  v_me uuid;
  v_group record;
  v_courses int; v_disc int; v_paees int; v_demands int;
  v_parts text[] := '{}';
BEGIN
  IF v_uid IS NULL THEN RAISE EXCEPTION 'Não autenticado'; END IF;
  SELECT id INTO v_me FROM users WHERE email = v_email AND active = true;
  IF NOT (COALESCE(public.is_administracao_geral_admin(v_uid), false) OR EXISTS (
    SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = v_me AND g.name = 'Administração Geral' AND p.name = 'Administradores')) THEN
    RAISE EXCEPTION 'Apenas administradores da Administração Geral podem excluir grupos';
  END IF;
  SELECT * INTO v_group FROM groups WHERE id = p_group_id;
  IF NOT FOUND THEN RAISE EXCEPTION 'Grupo não encontrado'; END IF;
  IF v_group.name = 'Administração Geral' THEN RAISE EXCEPTION 'O grupo "Administração Geral" não pode ser excluído'; END IF;

  SELECT count(*) INTO v_courses FROM courses WHERE group_id = p_group_id;
  SELECT count(*) INTO v_disc FROM disciplines WHERE group_id = p_group_id AND active = true;
  SELECT count(*) INTO v_paees FROM paees WHERE group_id = p_group_id;
  SELECT count(*) INTO v_demands FROM demands WHERE group_id = p_group_id;
  IF v_courses > 0 THEN v_parts := v_parts || (v_courses || ' curso(s)'); END IF;
  IF v_disc > 0 THEN v_parts := v_parts || (v_disc || ' disciplina(s) ativa(s)'); END IF;
  IF v_paees > 0 THEN v_parts := v_parts || (v_paees || ' PAEE(s)'); END IF;
  IF v_demands > 0 THEN v_parts := v_parts || (v_demands || ' demanda(s)'); END IF;
  IF array_length(v_parts, 1) > 0 THEN
    RAISE EXCEPTION 'O grupo "%" possui % associados. Remova ou transfira-os antes de excluir.', v_group.name, array_to_string(v_parts, ', ');
  END IF;

  UPDATE disciplines SET group_id = NULL WHERE group_id = p_group_id;
  UPDATE user_disciplines SET group_id = NULL WHERE group_id = p_group_id;
  DELETE FROM user_roles WHERE group_id = p_group_id;
  DELETE FROM permissions WHERE profile_id IN (SELECT id FROM profiles WHERE group_id = p_group_id);
  DELETE FROM user_profiles WHERE profile_id IN (SELECT id FROM profiles WHERE group_id = p_group_id);
  DELETE FROM profiles WHERE group_id = p_group_id;
  DELETE FROM groups WHERE id = p_group_id;
  RETURN jsonb_build_object('success', true, 'name', v_group.name);
END; $$;
REVOKE EXECUTE ON FUNCTION public.delete_permission_group(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.delete_permission_group(uuid) TO authenticated;

DROP TRIGGER IF EXISTS audit_groups_trigger ON public.groups;
CREATE TRIGGER audit_groups_trigger AFTER INSERT OR UPDATE OR DELETE ON public.groups
FOR EACH ROW EXECUTE FUNCTION public.audit_trigger_func();