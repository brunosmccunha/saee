-- =====================================================
-- CORREÇÃO DE RECURSÃO INFINITA - V2 (corrigido)
-- =====================================================

-- 1. DROPAR APENAS FUNÇÕES (não políticas - elas já existem)

-- 2. RECRIAR FUNÇÕES AUXILIARES COM SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.is_system_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE u.email = user_email
      AND p.name = 'Administradores'
      AND g.name = 'Administração Geral'
  )
$$;

CREATE OR REPLACE FUNCTION public.user_has_profile_in_group(_user_email text, _group_id uuid, _profile_name text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = _user_email
      AND p.group_id = _group_id
      AND p.name = _profile_name
  )
$$;

CREATE OR REPLACE FUNCTION public.is_group_admin(user_email text, target_group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = user_email
      AND p.group_id = target_group_id
      AND p.name = 'Administradores'
  )
$$;

CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE u.email = user_email
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  )
$$;

CREATE OR REPLACE FUNCTION public.user_can_access_pei(_user_email text, _pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    is_system_admin(_user_email)
    OR
    EXISTS (
      SELECT 1 FROM peis p
      JOIN users u ON u.id = p.coordinator_id
      WHERE p.id = _pei_id AND u.email = _user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id
      WHERE pd.pei_id = _pei_id 
        AND u.email = _user_email
        AND ud.active = true
    )
    OR
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = _pei_id AND u.email = _user_email
    )
$$;

CREATE OR REPLACE FUNCTION public.get_user_group_id(user_email text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT COALESCE(
    (
      SELECT p.group_id 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN users u ON u.id = up.user_id
      WHERE u.email = user_email
      LIMIT 1
    ),
    NULL
  )
$$;

CREATE OR REPLACE FUNCTION public.user_is_course_coordinator(_user_id uuid, _course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM courses 
    WHERE id = _course_id 
      AND coordenador_id = _user_id
  )
$$;

CREATE OR REPLACE FUNCTION public.user_is_discipline_teacher(_user_id uuid, _pei_discipline_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.id = _pei_discipline_id
      AND ud.user_id = _user_id
      AND ud.active = true
  )
$$;

CREATE OR REPLACE FUNCTION public.is_global_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name = 'Administradores'
  )
$$;