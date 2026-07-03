-- =============================================================
-- Security Fixes Batch (2026-07-03)
-- =============================================================

-- 1) module_edit_history: replace permissive ALL policy
DROP POLICY IF EXISTS "deny_anonymous_edit_history"          ON public.module_edit_history;
DROP POLICY IF EXISTS "Docentes podem ver histórico"         ON public.module_edit_history;
DROP POLICY IF EXISTS "Sistema pode inserir histórico"       ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_select_policy"    ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_insert_policy"    ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_update_policy"    ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_delete_policy"    ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_select_scoped"    ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_insert_own"       ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_update_admin_only" ON public.module_edit_history;
DROP POLICY IF EXISTS "module_edit_history_delete_admin_only" ON public.module_edit_history;

CREATE POLICY "module_edit_history_select_scoped"
ON public.module_edit_history
FOR SELECT
TO authenticated
USING (
  public.is_administracao_geral_admin(auth.uid())
  OR editor_id = auth.uid()
  OR public.user_can_view_module_history(auth.uid(), module_id, module_type)
);

CREATE POLICY "module_edit_history_insert_own"
ON public.module_edit_history
FOR INSERT
TO authenticated
WITH CHECK (
  editor_id = auth.uid()
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR public.user_can_view_module_history(auth.uid(), module_id, module_type)
  )
);

CREATE POLICY "module_edit_history_update_admin_only"
ON public.module_edit_history
FOR UPDATE
TO authenticated
USING (public.is_administracao_geral_admin(auth.uid()))
WITH CHECK (public.is_administracao_geral_admin(auth.uid()));

CREATE POLICY "module_edit_history_delete_admin_only"
ON public.module_edit_history
FOR DELETE
TO authenticated
USING (public.is_administracao_geral_admin(auth.uid()));


-- 2) paees: replace WITH CHECK (true) with real authorization
DROP POLICY IF EXISTS "paees_insert_with_permission" ON public.paees;
DROP POLICY IF EXISTS "paees_insert_authorized"      ON public.paees;

CREATE POLICY "paees_insert_authorized"
ON public.paees
FOR INSERT
TO authenticated
WITH CHECK (
  public.is_administracao_geral_admin(auth.uid())
  OR public.user_is_group_admin(auth.uid(), group_id)
  OR public.user_has_profile_in_group(
       (auth.jwt() ->> 'email'), group_id, 'CLAI'
     )
);


-- 3) pei-attachments storage: enforce ownership via PEI id in path
DROP POLICY IF EXISTS "Usuários autenticados podem fazer upload" ON storage.objects;
DROP POLICY IF EXISTS "Usuários podem ler arquivos do PEI"       ON storage.objects;
DROP POLICY IF EXISTS "Usuários podem deletar seus arquivos"     ON storage.objects;
DROP POLICY IF EXISTS "pei_attachments_select_scoped"            ON storage.objects;
DROP POLICY IF EXISTS "pei_attachments_insert_scoped"            ON storage.objects;
DROP POLICY IF EXISTS "pei_attachments_delete_scoped"            ON storage.objects;
DROP POLICY IF EXISTS "pei_attachments_update_scoped"            ON storage.objects;

CREATE POLICY "pei_attachments_select_scoped"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'pei-attachments'
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR public.user_can_view_pei(((storage.foldername(name))[1])::uuid, auth.uid())
  )
);

CREATE POLICY "pei_attachments_insert_scoped"
ON storage.objects FOR INSERT TO authenticated
WITH CHECK (
  bucket_id = 'pei-attachments'
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR public.user_can_edit_pei(((storage.foldername(name))[1])::uuid)
  )
);

CREATE POLICY "pei_attachments_update_scoped"
ON storage.objects FOR UPDATE TO authenticated
USING (
  bucket_id = 'pei-attachments'
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR public.user_can_edit_pei(((storage.foldername(name))[1])::uuid)
  )
)
WITH CHECK (
  bucket_id = 'pei-attachments'
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR public.user_can_edit_pei(((storage.foldername(name))[1])::uuid)
  )
);

CREATE POLICY "pei_attachments_delete_scoped"
ON storage.objects FOR DELETE TO authenticated
USING (
  bucket_id = 'pei-attachments'
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR public.user_can_edit_pei(((storage.foldername(name))[1])::uuid)
  )
);


-- 4) paee-refusal-declarations: make private + tighten SELECT
UPDATE storage.buckets SET public = false WHERE id = 'paee-refusal-declarations';

DROP POLICY IF EXISTS "Todos podem visualizar arquivos públicos" ON storage.objects;
DROP POLICY IF EXISTS "paee_refusal_select_scoped"               ON storage.objects;

CREATE POLICY "paee_refusal_select_scoped"
ON storage.objects FOR SELECT TO authenticated
USING (
  bucket_id = 'paee-refusal-declarations'
  AND (
    public.is_administracao_geral_admin(auth.uid())
    OR EXISTS (
      SELECT 1 FROM public.paees p
      WHERE p.id::text = (storage.foldername(name))[1]
        AND public.user_can_view_paee(auth.uid(), p.id)
    )
  )
);


-- 5) performance_logs: restrict INSERT to authenticated users
DROP POLICY IF EXISTS "system_insert_performance_logs"       ON public.performance_logs;
DROP POLICY IF EXISTS "performance_logs_insert_authenticated" ON public.performance_logs;

CREATE POLICY "performance_logs_insert_authenticated"
ON public.performance_logs
FOR INSERT
TO authenticated
WITH CHECK (
  user_id IS NULL OR user_id = auth.uid()
);


-- 6) Hardening: explicit restrictive policies blocking direct
--    client writes to append-only log tables. RLS with no policy
--    already denies these, but restrictive policies protect against
--    accidental broad policies being added later.
DROP POLICY IF EXISTS "audit_logs_block_client_writes" ON public.audit_logs;
CREATE POLICY "audit_logs_block_client_writes"
ON public.audit_logs AS RESTRICTIVE FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "audit_logs_block_client_update" ON public.audit_logs;
CREATE POLICY "audit_logs_block_client_update"
ON public.audit_logs AS RESTRICTIVE FOR UPDATE
TO anon, authenticated
USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "audit_logs_block_client_delete" ON public.audit_logs;
CREATE POLICY "audit_logs_block_client_delete"
ON public.audit_logs AS RESTRICTIVE FOR DELETE
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "paee_access_log_block_client_writes" ON public.paee_access_log;
CREATE POLICY "paee_access_log_block_client_writes"
ON public.paee_access_log AS RESTRICTIVE FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "paee_access_log_block_client_update" ON public.paee_access_log;
CREATE POLICY "paee_access_log_block_client_update"
ON public.paee_access_log AS RESTRICTIVE FOR UPDATE
TO anon, authenticated
USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "paee_access_log_block_client_delete" ON public.paee_access_log;
CREATE POLICY "paee_access_log_block_client_delete"
ON public.paee_access_log AS RESTRICTIVE FOR DELETE
TO anon, authenticated
USING (false);

DROP POLICY IF EXISTS "pei_removal_log_block_client_insert" ON public.pei_discipline_removal_log;
CREATE POLICY "pei_removal_log_block_client_insert"
ON public.pei_discipline_removal_log AS RESTRICTIVE FOR INSERT
TO anon, authenticated
WITH CHECK (false);

DROP POLICY IF EXISTS "pei_removal_log_block_client_update" ON public.pei_discipline_removal_log;
CREATE POLICY "pei_removal_log_block_client_update"
ON public.pei_discipline_removal_log AS RESTRICTIVE FOR UPDATE
TO anon, authenticated
USING (false) WITH CHECK (false);

DROP POLICY IF EXISTS "pei_removal_log_block_client_delete" ON public.pei_discipline_removal_log;
CREATE POLICY "pei_removal_log_block_client_delete"
ON public.pei_discipline_removal_log AS RESTRICTIVE FOR DELETE
TO anon, authenticated
USING (false);


-- 7) Revoke unnecessary EXECUTE on SECURITY DEFINER functions.
--    Trigger/internal functions should not be callable by clients.
DO $$
DECLARE
  fn RECORD;
  fn_sig text;
  trigger_names text[] := ARRAY[
    'audit_trigger_func','auto_create_rai','cleanup_user_roles_on_profile_removal',
    'create_pea_on_discipline_add','manage_admin_profile_inheritance',
    'notify_discipline_removal','notify_paee_created','notify_paee_updated','notify_pei_updated',
    'prevent_course_deletion_with_disciplines','prevent_course_deletion_with_years',
    'prevent_discipline_deletion_with_teachers','prevent_semester_deletion_with_disciplines',
    'prevent_year_deletion_with_semesters','remove_admin_profile_inheritance',
    'remove_user_role_from_profile','set_pei_creator','sync_user_cache',
    'sync_user_roles_from_profiles','update_courses_updated_at','update_paees_updated_at',
    'validate_paee_insert'
  ];
BEGIN
  FOR fn IN
    SELECT p.proname,
           pg_catalog.pg_get_function_identity_arguments(p.oid) AS args
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.prosecdef = true
       AND p.proname = ANY(trigger_names)
  LOOP
    fn_sig := format('public.%I(%s)', fn.proname, fn.args);
    EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM PUBLIC', fn_sig);
    BEGIN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon', fn_sig);
    EXCEPTION WHEN OTHERS THEN NULL; END;
    BEGIN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM authenticated', fn_sig);
    EXCEPTION WHEN OTHERS THEN NULL; END;
  END LOOP;
END
$$;

-- Revoke EXECUTE from anon on all remaining public SECURITY DEFINER
-- functions (anon should never call our RPC helpers).
DO $$
DECLARE
  fn RECORD;
  fn_sig text;
BEGIN
  FOR fn IN
    SELECT p.proname,
           pg_catalog.pg_get_function_identity_arguments(p.oid) AS args
      FROM pg_proc p
      JOIN pg_namespace n ON n.oid = p.pronamespace
     WHERE n.nspname = 'public'
       AND p.prosecdef = true
  LOOP
    fn_sig := format('public.%I(%s)', fn.proname, fn.args);
    BEGIN
      EXECUTE format('REVOKE EXECUTE ON FUNCTION %s FROM anon', fn_sig);
    EXCEPTION WHEN OTHERS THEN NULL; END;
  END LOOP;
END
$$;
