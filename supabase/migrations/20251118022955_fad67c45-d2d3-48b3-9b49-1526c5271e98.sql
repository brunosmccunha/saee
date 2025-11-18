-- =============================================
-- DEBUG: Adicionar logs detalhados na função can_insert_pei
-- Para descobrir EXATAMENTE onde a validação falha
-- =============================================

CREATE OR REPLACE FUNCTION can_insert_pei(
  p_paee_id UUID,
  p_course_id UUID,
  p_user_id UUID
)
RETURNS BOOLEAN
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_paee_group_id UUID;
  v_course_group_id UUID;
  v_is_admin BOOLEAN;
  v_is_coordinator BOOLEAN;
BEGIN
  RAISE NOTICE '🔍 [can_insert_pei] Iniciando validação';
  RAISE NOTICE '   paee_id: %, course_id: %, user_id: %', p_paee_id, p_course_id, p_user_id;
  
  -- Buscar group_id do PAEE
  SELECT group_id INTO v_paee_group_id
  FROM paees
  WHERE id = p_paee_id;
  
  RAISE NOTICE '   ✅ PAEE group_id: %', v_paee_group_id;
  
  -- Buscar group_id do CURSO
  SELECT group_id INTO v_course_group_id
  FROM courses
  WHERE id = p_course_id;
  
  RAISE NOTICE '   ✅ CURSO group_id: %', v_course_group_id;
  
  -- VALIDAÇÃO 1: PAEE e CURSO devem estar no MESMO grupo
  IF v_paee_group_id IS NULL OR v_course_group_id IS NULL THEN
    RAISE NOTICE '   ❌ FALHA: group_id NULL (paee: %, course: %)', v_paee_group_id, v_course_group_id;
    RETURN FALSE;
  END IF;
  
  IF v_paee_group_id != v_course_group_id THEN
    RAISE NOTICE '   ❌ FALHA: Grupos diferentes (paee: %, course: %)', v_paee_group_id, v_course_group_id;
    RETURN FALSE;
  END IF;
  
  RAISE NOTICE '   ✅ Grupos iguais: %', v_paee_group_id;
  
  -- VALIDAÇÃO 2: Usuário deve ser Admin/CLAI do grupo OU coordenador do curso
  
  -- Verificar se é Admin ou CLAI do grupo
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = p_user_id
    AND p.group_id = v_paee_group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) INTO v_is_admin;
  
  RAISE NOTICE '   Admin/CLAI?: %', v_is_admin;
  
  -- Verificar se é coordenador do curso
  SELECT EXISTS (
    SELECT 1
    FROM courses
    WHERE id = p_course_id
    AND coordenador_id = p_user_id
  ) INTO v_is_coordinator;
  
  RAISE NOTICE '   Coordenador?: %', v_is_coordinator;
  
  -- Retornar TRUE se for admin/CLAI OU coordenador
  IF v_is_admin OR v_is_coordinator THEN
    RAISE NOTICE '   ✅ SUCESSO: Usuário tem permissão';
    RETURN TRUE;
  ELSE
    RAISE NOTICE '   ❌ FALHA: Usuário NÃO tem permissão';
    RETURN FALSE;
  END IF;
END;
$$;