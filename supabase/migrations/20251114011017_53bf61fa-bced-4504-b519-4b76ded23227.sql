-- Corrigir get_dashboard_stats removendo filtros deleted_at inexistentes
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
  v_paees_count int;
  v_peis_count int;
  v_peas_count int;
  v_rais_count int;
  v_users_count int;
  v_courses_count int;
  v_disciplines_count int;
BEGIN
  -- Log início
  RAISE NOTICE 'get_dashboard_stats - User ID: %', v_user_id;
  
  IF v_user_id IS NULL THEN
    RAISE WARNING 'get_dashboard_stats - Usuário não autenticado';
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
  
  -- Buscar perfis do usuário
  SELECT array_agg(profile_id) INTO v_profile_ids
  FROM user_profiles
  WHERE user_id = v_user_id;
  
  RAISE NOTICE 'get_dashboard_stats - Profile IDs: %', v_profile_ids;
  
  IF v_profile_ids IS NULL OR array_length(v_profile_ids, 1) = 0 THEN
    RAISE WARNING 'get_dashboard_stats - Usuário sem perfis associados';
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
  
  -- Determinar perfil dominante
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
  
  RAISE NOTICE 'get_dashboard_stats - Perfil dominante: %, É docente: %', v_dominant_profile, v_is_docente;
  
  -- Contar registros (SEM filtro deleted_at)
  SELECT COUNT(*) INTO v_paees_count FROM paees;
  SELECT COUNT(*) INTO v_peis_count FROM peis;
  SELECT COUNT(*) INTO v_peas_count FROM peas;
  SELECT COUNT(*) INTO v_rais_count FROM rais;
  SELECT COUNT(*) INTO v_users_count FROM users;
  SELECT COUNT(*) INTO v_courses_count FROM courses WHERE active = true;
  SELECT COUNT(*) INTO v_disciplines_count FROM disciplines WHERE active = true;
  
  RAISE NOTICE 'get_dashboard_stats - Contagens: PAEEs=%, PEIs=%, PEAs=%, RAIs=%, Users=%, Courses=%, Disciplines=%',
    v_paees_count, v_peis_count, v_peas_count, v_rais_count, v_users_count, v_courses_count, v_disciplines_count;
  
  -- Montar resultado
  SELECT json_build_object(
    'totalPaees', v_paees_count,
    'totalPeis', v_peis_count,
    'totalPeas', v_peas_count,
    'totalRais', v_rais_count,
    'totalUsers', v_users_count,
    'totalCourses', v_courses_count,
    'totalDisciplines', v_disciplines_count,
    'dominantProfile', v_dominant_profile,
    'isDocente', v_is_docente
  ) INTO v_result;
  
  RAISE NOTICE 'get_dashboard_stats - Resultado final: %', v_result;
  
  RETURN v_result;
END;
$$;