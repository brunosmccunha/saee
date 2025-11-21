-- ========================================
-- CORREÇÃO DEFINITIVA: user_roles_cache
-- Elimina recursão infinita em RLS
-- ========================================

-- FASE 1: Criar tabela cache SEM RLS
CREATE TABLE IF NOT EXISTS public.user_roles_cache (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  roles app_role[] NOT NULL DEFAULT '{}',
  is_system_admin boolean GENERATED ALWAYS AS ('system_admin' = ANY(roles)) STORED,
  is_clai_admin boolean GENERATED ALWAYS AS ('clai_admin' = ANY(roles)) STORED,
  is_group_admin boolean GENERATED ALWAYS AS ('group_admin' = ANY(roles)) STORED,
  updated_at timestamptz DEFAULT now()
);

ALTER TABLE public.user_roles_cache DISABLE ROW LEVEL SECURITY;

CREATE INDEX IF NOT EXISTS idx_user_roles_cache_system_admin ON public.user_roles_cache(is_system_admin) WHERE is_system_admin;
CREATE INDEX IF NOT EXISTS idx_user_roles_cache_clai_admin ON public.user_roles_cache(is_clai_admin) WHERE is_clai_admin;
CREATE INDEX IF NOT EXISTS idx_user_roles_cache_group_admin ON public.user_roles_cache(is_group_admin) WHERE is_group_admin;

-- FASE 2: Popular cache
INSERT INTO public.user_roles_cache (user_id, roles)
SELECT user_id, array_agg(DISTINCT role ORDER BY role) as roles
FROM public.user_roles GROUP BY user_id
ON CONFLICT (user_id) DO UPDATE SET roles = EXCLUDED.roles, updated_at = now();

-- FASE 3: Recriar funções com CASCADE
DROP FUNCTION IF EXISTS public.has_role(uuid, app_role) CASCADE;
CREATE FUNCTION public.has_role(_user_id uuid, _role app_role)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT COALESCE(_role = ANY(roles), false) FROM user_roles_cache WHERE user_id = _user_id $$;

DROP FUNCTION IF EXISTS public.is_group_admin_via_profiles(uuid, uuid) CASCADE;
CREATE FUNCTION public.is_group_admin_via_profiles(p_user_id uuid, p_group_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT COALESCE(is_group_admin, false) FROM user_roles_cache WHERE user_id = p_user_id $$;

DROP FUNCTION IF EXISTS public.is_administracao_geral_member() CASCADE;
CREATE FUNCTION public.is_administracao_geral_member()
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT COALESCE(is_clai_admin OR is_system_admin, false) FROM user_roles_cache WHERE user_id = auth.uid() $$;

DROP FUNCTION IF EXISTS public.is_system_admin(text) CASCADE;
CREATE FUNCTION public.is_system_admin(_user_email text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT COALESCE(c.is_system_admin, false) FROM auth.users u LEFT JOIN user_roles_cache c ON c.user_id = u.id WHERE u.email = _user_email $$;

-- FASE 4: Recriar políticas RLS
CREATE POLICY "user_roles_view_by_global_admin" ON public.user_roles FOR SELECT USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "user_roles_manage_by_admins" ON public.user_roles FOR ALL USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "admins_view_permissions" ON public.permissions FOR SELECT USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "admins_manage_permissions" ON public.permissions FOR ALL USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "admins_manage_course_periods" ON public.course_periods FOR ALL USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "coordinators_manage_own_course_periods" ON public.course_periods FOR ALL USING (EXISTS (SELECT 1 FROM public.courses WHERE courses.id = course_periods.course_id AND courses.coordenador_id = auth.uid()));
CREATE POLICY "admins_manage_course_semesters" ON public.course_semesters FOR ALL USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "admins_insert_notifications" ON public.notifications FOR INSERT WITH CHECK (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "admins_manage_course_disciplines" ON public.course_disciplines FOR ALL USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "coordinators_view_course_disciplines" ON public.course_disciplines FOR SELECT USING (EXISTS (SELECT 1 FROM public.course_periods cp JOIN public.courses c ON c.id = cp.course_id WHERE cp.id = course_disciplines.course_period_id AND c.coordenador_id = auth.uid()));
CREATE POLICY "teachers_view_assigned_disciplines" ON public.course_disciplines FOR SELECT USING (EXISTS (SELECT 1 FROM public.user_bonds WHERE user_bonds.user_id = auth.uid() AND user_bonds.course_id IS NOT NULL));
CREATE POLICY "students_view_course_disciplines" ON public.course_disciplines FOR SELECT USING (EXISTS (SELECT 1 FROM public.user_bonds WHERE user_bonds.user_id = auth.uid()));
CREATE POLICY "admins_view_audit_logs" ON public.audit_logs FOR SELECT USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "admins_manage_profiles" ON public.user_profiles FOR ALL USING (public.has_role(auth.uid(), 'system_admin'));
CREATE POLICY "coordinators_manage_course_disciplines" ON public.disciplines FOR ALL USING (public.has_role(auth.uid(), 'system_admin') OR EXISTS (SELECT 1 FROM public.courses WHERE courses.coordenador_id = auth.uid()));

-- FASE 5: Trigger de sincronização
CREATE OR REPLACE FUNCTION public.sync_user_roles_cache()
RETURNS TRIGGER LANGUAGE plpgsql SECURITY DEFINER SET search_path = public
AS $$
BEGIN
  IF TG_OP = 'DELETE' THEN
    INSERT INTO user_roles_cache (user_id, roles)
    SELECT user_id, array_agg(DISTINCT role ORDER BY role) FROM user_roles WHERE user_id = OLD.user_id GROUP BY user_id
    ON CONFLICT (user_id) DO UPDATE SET roles = EXCLUDED.roles, updated_at = now();
    DELETE FROM user_roles_cache WHERE user_id = OLD.user_id AND NOT EXISTS (SELECT 1 FROM user_roles WHERE user_id = OLD.user_id);
    RETURN OLD;
  ELSE
    INSERT INTO user_roles_cache (user_id, roles)
    SELECT user_id, array_agg(DISTINCT role ORDER BY role) FROM user_roles WHERE user_id = NEW.user_id GROUP BY user_id
    ON CONFLICT (user_id) DO UPDATE SET roles = EXCLUDED.roles, updated_at = now();
    RETURN NEW;
  END IF;
END;
$$;

DROP TRIGGER IF EXISTS sync_user_roles_cache_trigger ON public.user_roles;
CREATE TRIGGER sync_user_roles_cache_trigger AFTER INSERT OR UPDATE OR DELETE ON public.user_roles FOR EACH ROW EXECUTE FUNCTION public.sync_user_roles_cache();