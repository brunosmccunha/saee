-- ==========================================
-- CORREÇÃO: Permitir estudantes verem seus PEAs
-- Estudantes podem ver PEAs de seus próprios PAEEs
-- RAIs permanecem bloqueados para estudantes
-- ==========================================

-- ✅ CORREÇÃO 1: Permitir estudantes verem seus próprios PEAs
CREATE OR REPLACE FUNCTION public.user_can_view_pea(pea_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_paee_group_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ BYPASS TOTAL: Administração Geral tem acesso a tudo
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE associado ao PEA
  SELECT pa.group_id INTO v_paee_group_id
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE pea.id = pea_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ NOVO: Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pea.id = pea_uuid
      AND pa.student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- ✅ NOVO: Verificar se é responsável do estudante
  IF EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON pa.student_id = u.id
    WHERE pea.id = pea_uuid
      AND u.responsible_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é administrador do grupo do PAEE
  IF EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = v_user_id
      AND p.group_id = v_paee_group_id
      AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é coordenador do curso
  IF EXISTS (
    SELECT 1
    FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE pea.id = pea_uuid
      AND c.coordenador_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é professor da disciplina do PEA
  IF EXISTS (
    SELECT 1
    FROM peas pea
    WHERE pea.id = pea_uuid
      AND pea.teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

COMMENT ON FUNCTION public.user_can_view_pea IS 
  'Verifica se usuário pode visualizar PEA. Estudantes podem ver PEAs de seus próprios PAEEs. Responsáveis podem ver PEAs dos filhos. Admins, CLAI, coordenadores e professores também têm acesso.';

-- ⛔ CORREÇÃO 2: Garantir que RAIs permaneçam bloqueados para estudantes
CREATE OR REPLACE FUNCTION public.user_can_view_rai(rai_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id uuid := auth.uid();
  v_paee_group_id uuid;
BEGIN
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ BYPASS TOTAL: Administração Geral tem acesso a tudo
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE associado ao RAI
  SELECT pa.group_id INTO v_paee_group_id
  FROM rais rai
  JOIN peas pea ON pea.id = rai.pea_id
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE rai.id = rai_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- ⛔ IMPORTANTE: Estudantes e responsáveis NÃO podem ver RAIs (relatórios avaliativos)
  -- Apenas admins, coordenadores e professores

  -- Verificar se é administrador do grupo do PAEE
  IF EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = v_user_id
      AND p.group_id = v_paee_group_id
      AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é coordenador do curso
  IF EXISTS (
    SELECT 1
    FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE rai.id = rai_uuid
      AND c.coordenador_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é professor da disciplina do RAI
  IF EXISTS (
    SELECT 1
    FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    WHERE rai.id = rai_uuid
      AND pea.teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$function$;

COMMENT ON FUNCTION public.user_can_view_rai IS 
  'Verifica se usuário pode visualizar RAI. ESTUDANTES E RESPONSÁVEIS NÃO PODEM VER (relatório avaliativo). Apenas admins, CLAI, coordenadores e professores.';