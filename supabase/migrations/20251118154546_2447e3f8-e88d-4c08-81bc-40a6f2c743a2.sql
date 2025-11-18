-- =====================================================
-- CORREÇÃO: Dashboard deve respeitar RLS
-- =====================================================
-- Problema: get_dashboard_stats faz COUNT direto sem aplicar RLS
-- Solução: Usar queries que respeitam as políticas RLS
-- =====================================================

DROP FUNCTION IF EXISTS public.get_dashboard_stats();

CREATE OR REPLACE FUNCTION public.get_dashboard_stats()
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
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
  v_user_email text;
BEGIN
  -- Buscar email do usuário para aplicar RLS
  SELECT email INTO v_user_email FROM users WHERE id = v_user_id;
  
  RAISE NOTICE 'get_dashboard_stats - User ID: %, Email: %', v_user_id, v_user_email;
  
  IF v_user_id IS NULL THEN
    RETURN json_build_object(
      'totalPaees', 0, 'totalPeis', 0, 'totalPeas', 0, 'totalRais', 0,
      'totalUsers', 0, 'totalCourses', 0, 'totalDisciplines', 0,
      'dominantProfile', 'user', 'isDocente', false
    );
  END IF;
  
  -- Buscar perfis
  SELECT array_agg(profile_id) INTO v_profile_ids
  FROM user_profiles WHERE user_id = v_user_id;
  
  IF v_profile_ids IS NULL OR array_length(v_profile_ids, 1) = 0 THEN
    RETURN json_build_object(
      'totalPaees', 0, 'totalPeis', 0, 'totalPeas', 0, 'totalRais', 0,
      'totalUsers', 0, 'totalCourses', 0, 'totalDisciplines', 0,
      'dominantProfile', 'user', 'isDocente', false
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
  
  -- CORREÇÃO: Contar apenas registros que o usuário pode acessar via RLS
  -- PAEEs: usar user_can_access_paee
  SELECT COUNT(*) INTO v_paees_count
  FROM paees pa
  WHERE user_can_access_paee(pa.id);
  
  -- PEIs: usar user_can_access_pei
  SELECT COUNT(*) INTO v_peis_count
  FROM peis pei
  WHERE user_can_access_pei(pei.id);
  
  -- PEAs: via PEI
  SELECT COUNT(*) INTO v_peas_count
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  WHERE user_can_access_pei(pd.pei_id);
  
  -- RAIs: via PEA
  SELECT COUNT(*) INTO v_rais_count
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  WHERE user_can_access_pei(pd.pei_id);
  
  -- Users, Courses e Disciplines: manter como antes (ou aplicar filtros específicos)
  IF is_system_admin(v_user_id) THEN
    SELECT COUNT(*) INTO v_users_count FROM users;
    SELECT COUNT(*) INTO v_courses_count FROM courses WHERE active = true;
    SELECT COUNT(*) INTO v_disciplines_count FROM disciplines WHERE active = true;
  ELSE
    -- Para não-admins, contar apenas recursos que gerenciam
    SELECT COUNT(DISTINCT u.id) INTO v_users_count
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE p.id = ANY(v_profile_ids);
    
    SELECT COUNT(*) INTO v_courses_count
    FROM courses c
    WHERE c.coordenador_id = v_user_id AND c.active = true;
    
    SELECT COUNT(DISTINCT ud.discipline_id) INTO v_disciplines_count
    FROM user_disciplines ud
    WHERE ud.user_id = v_user_id AND ud.active = true;
  END IF;
  
  RAISE NOTICE 'get_dashboard_stats - Contagens RLS: PAEEs=%, PEIs=%, PEAs=%, RAIs=%',
    v_paees_count, v_peis_count, v_peas_count, v_rais_count;
  
  RETURN json_build_object(
    'totalPaees', v_paees_count,
    'totalPeis', v_peis_count,
    'totalPeas', v_peas_count,
    'totalRais', v_rais_count,
    'totalUsers', v_users_count,
    'totalCourses', v_courses_count,
    'totalDisciplines', v_disciplines_count,
    'dominantProfile', v_dominant_profile,
    'isDocente', v_is_docente
  );
END;
$function$;