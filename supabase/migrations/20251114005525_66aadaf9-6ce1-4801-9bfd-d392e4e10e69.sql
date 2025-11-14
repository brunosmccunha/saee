-- ========================================
-- CORREÇÃO: Drop e Recreate de get_own_user_profile
-- ========================================

-- 1. Dropar função antiga que tem return type diferente
DROP FUNCTION IF EXISTS get_own_user_profile();

-- 2. Recriar com estrutura correta usando auth.users
CREATE OR REPLACE FUNCTION get_own_user_profile()
RETURNS TABLE(
  id uuid,
  email text,
  name text,
  force_password_change boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_user_id uuid;
  v_email text;
BEGIN
  -- Pegar dados do auth.users() que é RÁPIDO (sem RLS)
  SELECT auth.uid() INTO v_user_id;
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  SELECT au.email INTO v_email FROM auth.users au WHERE au.id = v_user_id;
  
  -- Retornar dados básicos + buscar apenas force_password_change e name
  RETURN QUERY
  SELECT 
    v_user_id as id,
    COALESCE(v_email, '') as email,
    COALESCE(u.name, '') as name,
    COALESCE(u.force_password_change, false) as force_password_change
  FROM users u
  WHERE u.id = v_user_id
  LIMIT 1;
END;
$$;

GRANT EXECUTE ON FUNCTION get_own_user_profile() TO authenticated;

-- 3. CRIAR get_dashboard_stats para consolidar queries do dashboard
CREATE OR REPLACE FUNCTION get_dashboard_stats()
RETURNS JSON
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
STABLE
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_result json;
  v_profile_ids uuid[];
  v_dominant_profile text := 'user';
  v_is_docente boolean := false;
BEGIN
  -- Se não está autenticado, retornar dados vazios
  IF v_user_id IS NULL THEN
    RETURN json_build_object(
      'totalPaees', 0,
      'totalPeis', 0,
      'totalPeas', 0,
      'totalRais', 0,
      'totalUsers', 0,
      'totalCourses', 0,
      'totalDisciplines', 0,
      'dominantProfile', 'user',
      'isDocente', false
    );
  END IF;
  
  -- Buscar profile_ids do usuário
  SELECT array_agg(profile_id) INTO v_profile_ids
  FROM user_profiles
  WHERE user_id = v_user_id;
  
  -- Se não tem perfis, retornar dados vazios
  IF v_profile_ids IS NULL OR array_length(v_profile_ids, 1) = 0 THEN
    RETURN json_build_object(
      'totalPaees', 0,
      'totalPeis', 0,
      'totalPeas', 0,
      'totalRais', 0,
      'totalUsers', 0,
      'totalCourses', 0,
      'totalDisciplines', 0,
      'dominantProfile', 'user',
      'isDocente', false
    );
  END IF;
  
  -- Determinar perfil dominante (admin > clai > coordenador > docente > user)
  SELECT 
    CASE 
      WHEN bool_or(g.name = 'Administração Geral' AND p.name IN ('Administrador', 'Administradores')) THEN 'admin'
      WHEN bool_or(g.name = 'Administração Geral' AND p.name = 'CLAI') THEN 'clai'
      WHEN bool_or(p.name = 'Coordenadores de Cursos') THEN 'coordenador'
      WHEN bool_or(p.name = 'Professores') THEN 'docente'
      ELSE 'user'
    END,
    bool_or(p.name = 'Professores')
  INTO v_dominant_profile, v_is_docente
  FROM profiles p
  JOIN groups g ON p.group_id = g.id
  WHERE p.id = ANY(v_profile_ids);
  
  -- Buscar contagens baseadas no perfil
  SELECT json_build_object(
    'totalPaees', (SELECT COUNT(*) FROM paees WHERE deleted_at IS NULL),
    'totalPeis', (SELECT COUNT(*) FROM peis WHERE deleted_at IS NULL),
    'totalPeas', (SELECT COUNT(*) FROM peas WHERE deleted_at IS NULL),
    'totalRais', (SELECT COUNT(*) FROM rais WHERE deleted_at IS NULL),
    'totalUsers', (SELECT COUNT(*) FROM users WHERE deleted_at IS NULL),
    'totalCourses', (SELECT COUNT(*) FROM courses WHERE deleted_at IS NULL),
    'totalDisciplines', (SELECT COUNT(*) FROM disciplines WHERE deleted_at IS NULL),
    'dominantProfile', v_dominant_profile,
    'isDocente', v_is_docente
  ) INTO v_result;
  
  RETURN v_result;
END;
$$;

GRANT EXECUTE ON FUNCTION get_dashboard_stats() TO authenticated;