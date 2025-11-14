-- CORREÇÕES DE SEGURANÇA CRÍTICAS - Fases 1-4

-- FASE 1: Corrigir get_visible_user_ids()
CREATE OR REPLACE FUNCTION public.get_visible_user_ids(viewer_id uuid)
RETURNS TABLE(user_id uuid)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF is_system_admin(get_current_user_email()) THEN
    RETURN QUERY SELECT id FROM users;
    RETURN;
  END IF;
  
  RETURN QUERY
    SELECT DISTINCT up.user_id FROM user_profiles up JOIN profiles p ON p.id = up.profile_id WHERE user_is_group_admin(viewer_id, p.group_id)
    UNION SELECT viewer_id
    UNION SELECT id FROM users WHERE responsible_id = viewer_id;
END;
$$;

-- FASE 2: Recriar user_can_view_paee()
DROP FUNCTION IF EXISTS public.user_can_view_paee(uuid, uuid) CASCADE;

CREATE FUNCTION public.user_can_view_paee(_user_id uuid, _paee_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT is_system_admin(get_current_user_email()) OR
    EXISTS (SELECT 1 FROM paees WHERE id = _paee_id AND user_is_group_admin(_user_id, group_id)) OR
    EXISTS (SELECT 1 FROM paees WHERE id = _paee_id AND student_id = _user_id) OR
    EXISTS (SELECT 1 FROM paees pa JOIN users u ON u.id = pa.student_id WHERE pa.id = _paee_id AND u.responsible_id = _user_id) OR
    EXISTS (SELECT 1 FROM paees pa JOIN peis pei ON pei.paee_id = pa.id JOIN courses c ON c.id = pei.course_id WHERE pa.id = _paee_id AND c.coordenador_id = _user_id) OR
    EXISTS (SELECT 1 FROM paees pa JOIN peis pei ON pei.paee_id = pa.id JOIN pei_disciplines pd ON pd.pei_id = pei.id JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id WHERE pa.id = _paee_id AND ud.user_id = _user_id AND ud.active = true)
$$;

-- Recriar RLS policies para paees
CREATE POLICY "Users can view PAEEs they have access to" ON paees FOR SELECT USING (user_can_view_paee(auth.uid(), id));
CREATE POLICY "users_see_allowed_paees" ON paees FOR SELECT USING (user_can_view_paee(auth.uid(), id));
CREATE POLICY "group_admins_manage_paees" ON paees FOR ALL USING (is_system_admin(get_current_user_email()) OR user_is_group_admin(auth.uid(), group_id) OR user_can_view_paee(auth.uid(), id)) WITH CHECK (is_system_admin(get_current_user_email()) OR user_is_group_admin(auth.uid(), group_id));

-- FASE 3: Auditoria
CREATE TABLE IF NOT EXISTS public.paee_access_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  paee_id uuid NOT NULL REFERENCES public.paees(id) ON DELETE CASCADE,
  accessed_by uuid NOT NULL,
  accessed_by_email text,
  accessed_at timestamptz NOT NULL DEFAULT now(),
  access_type text NOT NULL CHECK (access_type IN ('view', 'edit', 'delete')),
  ip_address inet,
  user_agent text
);

CREATE INDEX IF NOT EXISTS idx_paee_access_log_paee_id ON public.paee_access_log(paee_id);
CREATE INDEX IF NOT EXISTS idx_paee_access_log_accessed_by ON public.paee_access_log(accessed_by);
ALTER TABLE public.paee_access_log ENABLE ROW LEVEL SECURITY;
CREATE POLICY "System admins view access logs" ON public.paee_access_log FOR SELECT TO authenticated USING (is_system_admin(get_current_user_email()));

-- FASE 4: Rate limiting
ALTER TABLE public.password_recovery_requests ADD COLUMN IF NOT EXISTS request_ip inet;
CREATE INDEX IF NOT EXISTS idx_password_recovery_ip_time ON public.password_recovery_requests(request_ip, requested_at);

CREATE OR REPLACE FUNCTION public.check_password_recovery_rate_limit()
RETURNS trigger LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
DECLARE request_count integer;
BEGIN
  IF NEW.request_ip IS NULL THEN NEW.request_ip := '0.0.0.0'::inet; END IF;
  SELECT COUNT(*) INTO request_count FROM password_recovery_requests WHERE request_ip = NEW.request_ip AND requested_at > NOW() - INTERVAL '24 hours';
  IF request_count >= 3 THEN RAISE EXCEPTION 'Rate limit exceeded'; END IF;
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS password_recovery_rate_limit ON public.password_recovery_requests;
CREATE TRIGGER password_recovery_rate_limit BEFORE INSERT ON public.password_recovery_requests FOR EACH ROW EXECUTE FUNCTION public.check_password_recovery_rate_limit();