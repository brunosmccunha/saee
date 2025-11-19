-- ============================================================================
-- CORREÇÃO COMPLETA: Restaurar Dashboards e Acesso de Estudantes
-- ============================================================================
-- Objetivo: Corrigir as funções de permissão para que:
-- 1. Estudantes vejam seus próprios dados (PAEEs, PEIs, PEAs, RAIs)
-- 2. Administradores Gerais vejam todos os dados no dashboard
-- 3. get_dashboard_stats() funcione corretamente (depende de user_can_access_pei)
-- ============================================================================

-- ============================================================================
-- 1. ATUALIZAR user_can_view_paee() - Adicionar Estudante e Responsável
-- ============================================================================
CREATE OR REPLACE FUNCTION public.user_can_view_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
  v_user_groups uuid[];
  v_paee_group_id uuid;
BEGIN
  -- Obter ID do usuário autenticado
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verificar se é admin do sistema (Administração Geral)
  v_is_admin := EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    JOIN groups g ON p.group_id = g.id
    WHERE up.user_id = v_user_id 
    AND g.name = 'Administração Geral'
  );
  
  IF v_is_admin THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE
  SELECT group_id INTO v_paee_group_id
  FROM paees
  WHERE id = paee_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ NOVO: Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1 FROM paees
    WHERE id = paee_uuid 
    AND student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- ✅ NOVO: Verificar se é responsável do estudante
  IF EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON pa.student_id = u.id
    WHERE pa.id = paee_uuid 
    AND u.responsible_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é administrador do grupo do PAEE
  IF EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = v_user_id 
    AND p.group_id = v_paee_group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é coordenador do curso do estudante (via vínculos)
  IF EXISTS (
    SELECT 1 FROM paees pa
    JOIN users student ON pa.student_id = student.id
    JOIN user_bonds ub ON student.id = ub.user_id
    JOIN courses c ON ub.course_id = c.id
    WHERE pa.id = paee_uuid
    AND c.coordenador_id = v_user_id
    AND ub.active = true
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é docente de alguma disciplina do PEI do PAEE
  IF EXISTS (
    SELECT 1 FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pa.id = paee_uuid
    AND pea.teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- ============================================================================
-- 2. ATUALIZAR user_can_view_pei() - Adicionar Estudante e Responsável
-- ============================================================================
CREATE OR REPLACE FUNCTION public.user_can_view_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
  v_paee_group_id uuid;
BEGIN
  -- Obter ID do usuário autenticado
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verificar se é admin do sistema (Administração Geral)
  v_is_admin := EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    JOIN groups g ON p.group_id = g.id
    WHERE up.user_id = v_user_id 
    AND g.name = 'Administração Geral'
  );
  
  IF v_is_admin THEN
    RETURN true;
  END IF;

  -- ✅ NOVO: Verificar se é o próprio estudante (via PEI → PAEE → student_id)
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pei.paee_id = pa.id
    WHERE pei.id = pei_uuid 
    AND pa.student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- ✅ NOVO: Verificar se é responsável do estudante
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pei.paee_id = pa.id
    JOIN users u ON pa.student_id = u.id
    WHERE pei.id = pei_uuid 
    AND u.responsible_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE associado ao PEI
  SELECT pa.group_id INTO v_paee_group_id
  FROM peis pei
  JOIN paees pa ON pei.paee_id = pa.id
  WHERE pei.id = pei_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verificar se é administrador do grupo do PAEE
  IF EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON up.profile_id = p.id
    WHERE up.user_id = v_user_id 
    AND p.group_id = v_paee_group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é coordenador do curso do PEI
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON pei.course_id = c.id
    WHERE pei.id = pei_uuid
    AND c.coordenador_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é docente de alguma disciplina do PEI
  IF EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pd.pei_id = pei_uuid
    AND pea.teacher_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;

-- ============================================================================
-- 3. RECRIAR user_can_access_pei() como ALIAS para user_can_view_pei()
-- ============================================================================
-- Esta função é necessária para compatibilidade com get_dashboard_stats()
-- que ainda usa user_can_access_pei() para contar PEIs no dashboard
-- ============================================================================
CREATE OR REPLACE FUNCTION public.user_can_access_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Simplesmente delegar para user_can_view_pei()
  -- Isso garante que as mesmas regras de permissão sejam aplicadas
  RETURN user_can_view_pei(pei_uuid);
END;
$$;

-- ============================================================================
-- 4. COMENTÁRIOS E DOCUMENTAÇÃO
-- ============================================================================
COMMENT ON FUNCTION public.user_can_view_paee(uuid) IS 
'Verifica se o usuário pode visualizar um PAEE. Permite: Admin Sistema, Admin Grupo, CLAI, Coordenador do Curso, Docentes, PRÓPRIO ESTUDANTE e RESPONSÁVEL';

COMMENT ON FUNCTION public.user_can_view_pei(uuid) IS 
'Verifica se o usuário pode visualizar um PEI. Permite: Admin Sistema, Admin Grupo, CLAI, Coordenador do Curso, Docentes, PRÓPRIO ESTUDANTE e RESPONSÁVEL';

COMMENT ON FUNCTION public.user_can_access_pei(uuid) IS 
'ALIAS para user_can_view_pei(). Mantido para compatibilidade com get_dashboard_stats() e outras partes do sistema';
