CREATE OR REPLACE FUNCTION public.is_self_or_privileged(p_user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT coalesce(auth.role(), '') NOT IN ('anon','authenticated')
    OR (auth.uid() IS NOT NULL AND (
         p_user_id = auth.uid()
         OR p_user_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email' LIMIT 1)
         OR is_system_admin(auth.uid())))
$$;
REVOKE EXECUTE ON FUNCTION public.is_self_or_privileged(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.is_self_or_privileged(uuid) TO authenticated, service_role;

-- Crypto-random activation codes
CREATE OR REPLACE FUNCTION public.generate_unique_activation_code()
RETURNS text LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public', 'extensions' AS $$
DECLARE
  alphabet constant text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';
  b bytea; code text; i int; code_exists boolean;
BEGIN
  LOOP
    b := extensions.gen_random_bytes(9);
    code := '';
    FOR i IN 0..8 LOOP
      code := code || substr(alphabet, (get_byte(b, i) % 32) + 1, 1);
      IF i IN (2,5) THEN code := code || '-'; END IF;
    END LOOP;
    SELECT EXISTS (SELECT 1 FROM activation_codes WHERE code_hash = encode(sha256(code::bytea), 'hex')) INTO code_exists;
    EXIT WHEN NOT code_exists;
  END LOOP;
  RETURN code;
END;
$$;
REVOKE EXECUTE ON FUNCTION public.generate_unique_activation_code() FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.generate_unique_activation_code() TO service_role;

-- PEI consolidated: check access
DO $do$
DECLARE src text;
BEGIN
  SELECT pg_get_functiondef('public.get_pei_full_data_by_id(uuid)'::regprocedure) INTO src;
  src := replace(src, E'BEGIN\n', E'BEGIN\n  IF auth.uid() IS NULL OR NOT can_user_view_pei((auth.jwt() ->> ''email''), p_pei_id) THEN\n    RAISE EXCEPTION ''Acesso negado'';\n  END IF;\n');
  EXECUTE src;
END $do$;
REVOKE EXECUTE ON FUNCTION public.get_pei_full_data_by_id(uuid) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_pei_full_data_by_id(uuid) TO authenticated, service_role;

-- Permissions data: only self, admins, or service
DO $do$
DECLARE src text;
BEGIN
  SELECT pg_get_functiondef('public.get_all_user_permissions_data(text)'::regprocedure) INTO src;
  src := regexp_replace(src, E'BEGIN\n', E'BEGIN\n    IF coalesce(auth.role(), '''') IN (''anon'',''authenticated'') THEN\n      IF auth.uid() IS NULL THEN RAISE EXCEPTION ''Acesso negado''; END IF;\n      IF lower(user_email) <> lower(coalesce(auth.jwt() ->> ''email'', '''')) AND NOT is_system_admin(auth.uid()) THEN\n        RAISE EXCEPTION ''Acesso negado'';\n      END IF;\n    END IF;\n');
  EXECUTE src;
END $do$;
REVOKE EXECUTE ON FUNCTION public.get_all_user_permissions_data(text) FROM PUBLIC, anon;
GRANT EXECUTE ON FUNCTION public.get_all_user_permissions_data(text) TO authenticated, service_role;

-- has_role ignores deactivated accounts
CREATE OR REPLACE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT COALESCE((
    SELECT _role = ANY(c.roles) FROM user_roles_cache c WHERE c.user_id = _user_id
  ), false)
  AND NOT EXISTS (
    SELECT 1 FROM users u
    WHERE (u.id = _user_id OR u.email = (SELECT au.email FROM auth.users au WHERE au.id = _user_id))
      AND u.active = false)
$$;

-- PEI module save: server-derived sign-offs
CREATE OR REPLACE FUNCTION public.save_pei_module_secure(p_pei_id uuid, p_module_number integer, p_module_data jsonb, p_completed boolean)
RETURNS pei_modules LANGUAGE plpgsql SECURITY DEFINER SET search_path TO 'public' AS $$
DECLARE
  v_user_id UUID := auth.uid();
  v_row public.pei_modules;
  v_existing jsonb;
  v_sigs jsonb;
  v_data jsonb;
  v_me record;
BEGIN
  IF v_user_id IS NULL THEN RAISE EXCEPTION 'Usuário não autenticado'; END IF;
  IF NOT user_can_edit_pei(p_pei_id) THEN RAISE EXCEPTION 'Usuário não tem permissão para editar este PEI'; END IF;

  SELECT module_data INTO v_existing FROM pei_modules WHERE pei_id = p_pei_id AND module_number = p_module_number;
  v_sigs := COALESCE(v_existing -> 'assinaturas', '[]'::jsonb);
  IF jsonb_typeof(v_sigs) <> 'array' THEN v_sigs := '[]'::jsonb; END IF;

  v_data := COALESCE(p_module_data, '{}'::jsonb) - 'assinaturas' - 'data_conclusao' - 'concluido_por';

  IF p_completed THEN
    SELECT id, name, email INTO v_me FROM users WHERE email = auth.jwt() ->> 'email' LIMIT 1;
    IF NOT EXISTS (SELECT 1 FROM jsonb_array_elements(v_sigs) s WHERE s ->> 'user_id' = COALESCE(v_me.id, v_user_id)::text) THEN
      v_sigs := v_sigs || jsonb_build_array(jsonb_build_object(
        'user_id', COALESCE(v_me.id, v_user_id), 'user_name', v_me.name, 'user_email', v_me.email,
        'role', 'coordenador', 'signed_at', now()));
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
END;
$$;

-- can_view_group: used by RLS with auth.uid(); block probing others
CREATE OR REPLACE FUNCTION public.can_view_group(_group_id uuid, _user_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path TO 'public' AS $$
  SELECT is_self_or_privileged(_user_id) AND (
    is_administracao_geral_admin(_user_id)
    OR user_is_group_admin(_user_id, _group_id)
    OR EXISTS (SELECT 1 FROM user_profiles up JOIN profiles p ON p.id = up.profile_id
               WHERE up.user_id = _user_id AND p.group_id = _group_id))
$$;

-- Unused-by-clients checker functions: no direct execution
REVOKE EXECUTE ON FUNCTION public.bond_is_in_use(uuid,text,text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_insert_pei(uuid,uuid,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_user_view_pei(text,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_user_view_pei(uuid,text) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_pei_discipline(uuid,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_rai(uuid,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_pea(uuid,uuid) FROM PUBLIC, anon, authenticated;
REVOKE EXECUTE ON FUNCTION public.can_view_user_bond(uuid,uuid) FROM PUBLIC, anon, authenticated;
GRANT EXECUTE ON FUNCTION public.bond_is_in_use(uuid,text,text), public.can_insert_pei(uuid,uuid,uuid),
  public.can_user_view_pei(text,uuid), public.can_user_view_pei(uuid,text), public.can_view_pei_discipline(uuid,uuid),
  public.can_view_rai(uuid,uuid), public.can_view_pea(uuid,uuid), public.can_view_user_bond(uuid,uuid) TO service_role;

-- Refusal declaration files: scoped read
DROP POLICY IF EXISTS "Todos podem visualizar arquivos públicos" ON storage.objects;
CREATE POLICY "Ver declaracao de recusa do PAEE acessivel" ON storage.objects
  FOR SELECT TO authenticated
  USING (bucket_id = 'paee-refusal-declarations'
         AND public.user_can_view_paee(((storage.foldername(name))[1])::uuid));