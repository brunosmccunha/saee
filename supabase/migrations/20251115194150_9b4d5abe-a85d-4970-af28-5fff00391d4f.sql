-- ========================================
-- CORREÇÃO COMPLETA: CLAI como PERFIL (não grupo)
-- PASSO 1: Dropar funções existentes
-- ========================================

DROP FUNCTION IF EXISTS public.get_user_disciplines_optimized(uuid, uuid);
DROP FUNCTION IF EXISTS public.can_create_pei_v2(uuid, uuid);
DROP FUNCTION IF EXISTS public.get_dashboard_stats(uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pei(uuid, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_paee_module(uuid, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pei_module(uuid, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pea_module(uuid, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_rai_module(uuid, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_module_history(uuid, uuid, text);
DROP FUNCTION IF EXISTS public.user_can_access_pea_fast(uuid, uuid);
DROP FUNCTION IF EXISTS public.user_can_access_rai_fast(uuid, uuid);

-- ========================================
-- PASSO 2: Recriar funções corrigidas
-- ========================================

-- 1️⃣ get_user_disciplines_optimized
CREATE FUNCTION public.get_user_disciplines_optimized(
  p_user_id uuid,
  p_group_id uuid DEFAULT NULL::uuid
)
RETURNS TABLE(
  id uuid,
  name text,
  description text,
  active boolean,
  group_id uuid,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_type text;
  v_is_clai boolean;
  v_user_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT type INTO v_user_type FROM users WHERE users.id = p_user_id;
  SELECT group_id INTO v_user_group_id FROM users WHERE users.id = p_user_id;

  IF v_is_clai THEN
    RETURN QUERY
    SELECT d.id, d.name, d.description, d.active, d.group_id, d.created_at, d.updated_at
    FROM disciplines d
    WHERE d.group_id = COALESCE(p_group_id, v_user_group_id)
    ORDER BY d.name;
    RETURN;
  END IF;

  IF v_user_type = 'coordenador' THEN
    RETURN QUERY
    SELECT DISTINCT d.id, d.name, d.description, d.active, d.group_id, d.created_at, d.updated_at
    FROM disciplines d
    INNER JOIN course_disciplines cd ON cd.discipline_id = d.id
    INNER JOIN course_periods cp ON cp.id = cd.course_period_id
    INNER JOIN courses c ON c.id = cp.course_id
    WHERE c.coordenador_id = p_user_id
      AND (p_group_id IS NULL OR d.group_id = p_group_id)
    ORDER BY d.name;
    RETURN;
  END IF;

  IF v_user_type = 'docente' THEN
    RETURN QUERY
    SELECT DISTINCT d.id, d.name, d.description, d.active, d.group_id, d.created_at, d.updated_at
    FROM disciplines d
    INNER JOIN user_bonds ub ON ub.discipline_id = d.id
    WHERE ub.user_id = p_user_id
      AND ub.bond_type = 'docente'
      AND ub.active = true
      AND (p_group_id IS NULL OR d.group_id = p_group_id)
    ORDER BY d.name;
    RETURN;
  END IF;

  IF v_user_type = 'estudante' THEN
    RETURN QUERY
    SELECT DISTINCT d.id, d.name, d.description, d.active, d.group_id, d.created_at, d.updated_at
    FROM disciplines d
    INNER JOIN course_disciplines cd ON cd.discipline_id = d.id
    INNER JOIN course_periods cp ON cp.id = cd.course_period_id
    INNER JOIN user_bonds ub ON ub.course_id = cp.course_id
    WHERE ub.user_id = p_user_id
      AND ub.bond_type = 'estudante'
      AND ub.active = true
      AND (p_group_id IS NULL OR d.group_id = p_group_id)
    ORDER BY d.name;
    RETURN;
  END IF;

  RETURN;
END;
$$;

-- 2️⃣ can_create_pei_v2
CREATE FUNCTION public.can_create_pei_v2(p_user_id uuid, p_student_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_type text;
  v_is_clai boolean;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  IF v_is_clai THEN
    RETURN true;
  END IF;

  SELECT type INTO v_user_type FROM users WHERE id = p_user_id;

  IF v_user_type = 'coordenador' THEN
    RETURN EXISTS(
      SELECT 1 FROM user_bonds ub
      INNER JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = p_student_id
        AND ub.bond_type = 'estudante'
        AND ub.active = true
        AND c.coordenador_id = p_user_id
    );
  END IF;

  RETURN false;
END;
$$;

-- 3️⃣ get_dashboard_stats
CREATE FUNCTION public.get_dashboard_stats(p_user_id uuid)
RETURNS json
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_type text;
  v_is_clai boolean;
  v_user_group_id uuid;
  v_stats json;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT type, group_id INTO v_user_type, v_user_group_id FROM users WHERE id = p_user_id;

  IF v_is_clai THEN
    SELECT json_build_object(
      'total_paees', (SELECT COUNT(*) FROM paees WHERE group_id = v_user_group_id),
      'total_peis', (SELECT COUNT(*) FROM peis p JOIN paees pa ON pa.id = p.paee_id WHERE pa.group_id = v_user_group_id),
      'total_peas', (SELECT COUNT(*) FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE pa.group_id = v_user_group_id),
      'total_rais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN paees pa ON pa.id = p.paee_id WHERE pa.group_id = v_user_group_id),
      'pending_authorizations', (SELECT COUNT(*) FROM paees WHERE group_id = v_user_group_id AND authorization_status = 'pending')
    ) INTO v_stats;
    RETURN v_stats;
  END IF;

  IF v_user_type = 'coordenador' THEN
    SELECT json_build_object(
      'total_paees', (SELECT COUNT(DISTINCT pa.id) FROM paees pa JOIN peis p ON p.paee_id = pa.id JOIN courses c ON c.id = p.course_id WHERE c.coordenador_id = p_user_id),
      'total_peis', (SELECT COUNT(*) FROM peis p JOIN courses c ON c.id = p.course_id WHERE c.coordenador_id = p_user_id),
      'total_peas', (SELECT COUNT(*) FROM peas pe JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN courses c ON c.id = p.course_id WHERE c.coordenador_id = p_user_id),
      'total_rais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON pe.id = r.pea_id JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id JOIN peis p ON p.id = pd.pei_id JOIN courses c ON c.id = p.course_id WHERE c.coordenador_id = p_user_id),
      'pending_authorizations', (SELECT COUNT(DISTINCT pa.id) FROM paees pa JOIN peis p ON p.paee_id = pa.id JOIN courses c ON c.id = p.course_id WHERE c.coordenador_id = p_user_id AND pa.authorization_status = 'pending')
    ) INTO v_stats;
    RETURN v_stats;
  END IF;

  IF v_user_type = 'docente' THEN
    SELECT json_build_object(
      'total_peas', (SELECT COUNT(*) FROM peas WHERE teacher_id = p_user_id),
      'total_rais', (SELECT COUNT(*) FROM rais r JOIN peas pe ON pe.id = r.pea_id WHERE pe.teacher_id = p_user_id)
    ) INTO v_stats;
    RETURN v_stats;
  END IF;

  RETURN '{}'::json;
END;
$$;

-- 4️⃣ user_can_view_pei
CREATE FUNCTION public.user_can_view_pei(p_user_id uuid, p_pei_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_type text;
  v_is_clai boolean;
  v_pei_group_id uuid;
  v_user_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT pa.group_id INTO v_pei_group_id
  FROM peis p
  JOIN paees pa ON pa.id = p.paee_id
  WHERE p.id = p_pei_id;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  IF v_is_clai AND v_pei_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  SELECT type INTO v_user_type FROM users WHERE id = p_user_id;

  IF v_user_type = 'estudante' THEN
    RETURN EXISTS(
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      WHERE p.id = p_pei_id AND pa.student_id = p_user_id
    );
  END IF;

  IF v_user_type = 'coordenador' THEN
    RETURN EXISTS(
      SELECT 1 FROM peis p
      JOIN courses c ON c.id = p.course_id
      WHERE p.id = p_pei_id AND c.coordenador_id = p_user_id
    );
  END IF;

  IF v_user_type = 'docente' THEN
    RETURN EXISTS(
      SELECT 1 FROM peas pe
      JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
      WHERE pd.pei_id = p_pei_id AND pe.teacher_id = p_user_id
    );
  END IF;

  RETURN false;
END;
$$;

-- 5️⃣ user_can_view_paee_module
CREATE FUNCTION public.user_can_view_paee_module(p_user_id uuid, p_module_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_paee_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  SELECT pa.group_id INTO v_paee_group_id
  FROM paee_modules pm
  JOIN paees pa ON pa.id = pm.paee_id
  WHERE pm.id = p_module_id;

  IF v_is_clai AND v_paee_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  RETURN EXISTS(
    SELECT 1 FROM paee_modules pm
    WHERE pm.id = p_module_id
      AND public.user_can_view_paee(p_user_id, pm.paee_id)
  );
END;
$$;

-- 6️⃣ user_can_view_pei_module
CREATE FUNCTION public.user_can_view_pei_module(p_user_id uuid, p_module_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_pei_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  SELECT pa.group_id INTO v_pei_group_id
  FROM pei_modules pm
  JOIN peis p ON p.id = pm.pei_id
  JOIN paees pa ON pa.id = p.paee_id
  WHERE pm.id = p_module_id;

  IF v_is_clai AND v_pei_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  RETURN EXISTS(
    SELECT 1 FROM pei_modules pm
    WHERE pm.id = p_module_id
      AND public.user_can_view_pei(p_user_id, pm.pei_id)
  );
END;
$$;

-- 7️⃣ user_can_view_pea_module
CREATE FUNCTION public.user_can_view_pea_module(p_user_id uuid, p_module_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_pea_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  SELECT pa.group_id INTO v_pea_group_id
  FROM pea_modules pm
  JOIN peas pe ON pe.id = pm.pea_id
  JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
  JOIN peis p ON p.id = pd.pei_id
  JOIN paees pa ON pa.id = p.paee_id
  WHERE pm.id = p_module_id;

  IF v_is_clai AND v_pea_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  RETURN EXISTS(
    SELECT 1 FROM pea_modules pm
    JOIN peas pe ON pe.id = pm.pea_id
    WHERE pm.id = p_module_id
      AND (pe.teacher_id = p_user_id OR public.user_can_view_pei(p_user_id, (SELECT pei_id FROM pei_disciplines WHERE id = pe.pei_discipline_id)))
  );
END;
$$;

-- 8️⃣ user_can_view_rai_module
CREATE FUNCTION public.user_can_view_rai_module(p_user_id uuid, p_module_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_rai_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  SELECT pa.group_id INTO v_rai_group_id
  FROM rai_modules rm
  JOIN rais r ON r.id = rm.rai_id
  JOIN peas pe ON pe.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
  JOIN peis p ON p.id = pd.pei_id
  JOIN paees pa ON pa.id = p.paee_id
  WHERE rm.id = p_module_id;

  IF v_is_clai AND v_rai_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  RETURN EXISTS(
    SELECT 1 FROM rai_modules rm
    JOIN rais r ON r.id = rm.rai_id
    JOIN peas pe ON pe.id = r.pea_id
    WHERE rm.id = p_module_id
      AND (pe.teacher_id = p_user_id OR public.user_can_view_pei(p_user_id, (SELECT pei_id FROM pei_disciplines WHERE id = pe.pei_discipline_id)))
  );
END;
$$;

-- 9️⃣ user_can_view_module_history
CREATE FUNCTION public.user_can_view_module_history(p_user_id uuid, p_module_id uuid, p_module_type text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_module_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  IF p_module_type = 'paee' THEN
    SELECT pa.group_id INTO v_module_group_id
    FROM paee_modules pm
    JOIN paees pa ON pa.id = pm.paee_id
    WHERE pm.id = p_module_id;
    
    IF v_is_clai AND v_module_group_id = v_user_group_id THEN
      RETURN true;
    END IF;
    RETURN public.user_can_view_paee_module(p_user_id, p_module_id);
  END IF;

  IF p_module_type = 'pei' THEN
    SELECT pa.group_id INTO v_module_group_id
    FROM pei_modules pm
    JOIN peis p ON p.id = pm.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE pm.id = p_module_id;
    
    IF v_is_clai AND v_module_group_id = v_user_group_id THEN
      RETURN true;
    END IF;
    RETURN public.user_can_view_pei_module(p_user_id, p_module_id);
  END IF;

  IF p_module_type = 'pea' THEN
    SELECT pa.group_id INTO v_module_group_id
    FROM pea_modules pm
    JOIN peas pe ON pe.id = pm.pea_id
    JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE pm.id = p_module_id;
    
    IF v_is_clai AND v_module_group_id = v_user_group_id THEN
      RETURN true;
    END IF;
    RETURN public.user_can_view_pea_module(p_user_id, p_module_id);
  END IF;

  IF p_module_type = 'rai' THEN
    SELECT pa.group_id INTO v_module_group_id
    FROM rai_modules rm
    JOIN rais r ON r.id = rm.rai_id
    JOIN peas pe ON pe.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
    JOIN peis p ON p.id = pd.pei_id
    JOIN paees pa ON pa.id = p.paee_id
    WHERE rm.id = p_module_id;
    
    IF v_is_clai AND v_module_group_id = v_user_group_id THEN
      RETURN true;
    END IF;
    RETURN public.user_can_view_rai_module(p_user_id, p_module_id);
  END IF;

  RETURN false;
END;
$$;

-- 🔟 user_can_access_pea_fast
CREATE FUNCTION public.user_can_access_pea_fast(p_user_id uuid, p_pea_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_pea_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  SELECT pa.group_id INTO v_pea_group_id
  FROM peas pe
  JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
  JOIN peis p ON p.id = pd.pei_id
  JOIN paees pa ON pa.id = p.paee_id
  WHERE pe.id = p_pea_id;

  IF v_is_clai AND v_pea_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  RETURN EXISTS(
    SELECT 1 FROM peas pe WHERE pe.id = p_pea_id AND pe.teacher_id = p_user_id
  );
END;
$$;

-- 1️⃣1️⃣ user_can_access_rai_fast
CREATE FUNCTION public.user_can_access_rai_fast(p_user_id uuid, p_rai_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_is_clai boolean;
  v_user_group_id uuid;
  v_rai_group_id uuid;
BEGIN
  SELECT EXISTS(
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id AND p.name = 'CLAI'
  ) INTO v_is_clai;

  SELECT group_id INTO v_user_group_id FROM users WHERE id = p_user_id;

  SELECT pa.group_id INTO v_rai_group_id
  FROM rais r
  JOIN peas pe ON pe.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = pe.pei_discipline_id
  JOIN peis p ON p.id = pd.pei_id
  JOIN paees pa ON pa.id = p.paee_id
  WHERE r.id = p_rai_id;

  IF v_is_clai AND v_rai_group_id = v_user_group_id THEN
    RETURN true;
  END IF;

  RETURN EXISTS(
    SELECT 1 FROM rais r
    JOIN peas pe ON pe.id = r.pea_id
    WHERE r.id = p_rai_id AND pe.teacher_id = p_user_id
  );
END;
$$;