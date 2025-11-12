-- FASE 1: POLÍTICAS RLS - Abordagem segura (sem CASCADE)
-- Criar novas funções e políticas primeiro, depois limpar

-- 1. Criar funções auxiliares (sobrescrever existentes)
CREATE OR REPLACE FUNCTION public.get_current_user_id()
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$ SELECT id FROM users WHERE email = (auth.jwt() ->> 'email') LIMIT 1; $$;

CREATE OR REPLACE FUNCTION public.get_user_group_id(user_email text)
RETURNS uuid LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT COALESCE((SELECT p.group_id FROM users u
   JOIN user_profiles up ON up.user_id = u.id JOIN profiles p ON p.id = up.profile_id
   WHERE u.email = user_email LIMIT 1), NULL);
$$;

CREATE OR REPLACE FUNCTION public.is_global_admin(user_email text)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM users u
   JOIN user_profiles up ON up.user_id = u.id JOIN profiles p ON p.id = up.profile_id
   WHERE u.email = user_email AND p.name = 'Administradores'
     AND p.group_id = (SELECT id FROM groups WHERE name = 'Administração Geral' LIMIT 1));
$$;

CREATE OR REPLACE FUNCTION public.is_group_admin(user_email text, target_group_id uuid)
RETURNS boolean LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT EXISTS (SELECT 1 FROM users u
   JOIN user_profiles up ON up.user_id = u.id JOIN profiles p ON p.id = up.profile_id
   WHERE u.email = user_email AND p.name = 'Administradores' AND p.group_id = target_group_id);
$$;

-- 2. Criar índices para performance
CREATE INDEX IF NOT EXISTS idx_users_email ON public.users(email);
CREATE INDEX IF NOT EXISTS idx_users_responsible_id ON public.users(responsible_id);
CREATE INDEX IF NOT EXISTS idx_users_birth_date ON public.users(birth_date);
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id ON public.user_profiles(user_id);
CREATE INDEX IF NOT EXISTS idx_user_profiles_profile_id ON public.user_profiles(profile_id);
CREATE INDEX IF NOT EXISTS idx_profiles_group_id ON public.profiles(group_id);
CREATE INDEX IF NOT EXISTS idx_profiles_name ON public.profiles(name);