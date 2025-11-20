-- ============================================
-- FASE 1: Limpar e corrigir RLS da tabela users
-- ============================================

-- Remover políticas problemáticas que causam recursão
DROP POLICY IF EXISTS "users_read_own_or_group_data" ON public.users;
DROP POLICY IF EXISTS "users_view_sensitive_data" ON public.users;
DROP POLICY IF EXISTS "users_view_own_responsible" ON public.users;

-- Criar função SECURITY DEFINER para visão de responsável (sem recursão)
CREATE OR REPLACE FUNCTION public.user_can_view_own_responsible(_viewer_id uuid, _target_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    WHERE u.id = _viewer_id
      AND u.responsible_id = _target_id
      AND u.responsible_id IS NOT NULL
  );
$$;

-- Recriar policy de responsável de forma segura (opcional)
CREATE POLICY "users_view_own_responsible"
ON public.users
FOR SELECT
TO authenticated
USING (user_can_view_own_responsible(auth.uid(), id));

-- ============================================
-- FASE 2: Padronizar bypass da Administração Geral
-- ============================================

-- Atualizar user_can_access_paee para incluir bypass completo
CREATE OR REPLACE FUNCTION public.user_can_access_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_paee_group_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ BYPASS TOTAL: Administração Geral tem acesso a tudo
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE
  SELECT group_id INTO v_paee_group_id
  FROM paees
  WHERE id = paee_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1 FROM paees
    WHERE id = paee_uuid 
    AND student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é responsável do estudante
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

  -- Verificar se é coordenador do curso do estudante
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

-- Atualizar user_can_view_pei para incluir bypass completo
CREATE OR REPLACE FUNCTION public.user_can_view_pei(pei_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_paee_group_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ BYPASS TOTAL: Administração Geral tem acesso a tudo
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pei.paee_id = pa.id
    WHERE pei.id = pei_uuid 
    AND pa.student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é responsável do estudante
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

-- Atualizar user_can_view_paee para incluir bypass completo
CREATE OR REPLACE FUNCTION public.user_can_view_paee(paee_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_paee_group_id uuid;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ BYPASS TOTAL: Administração Geral tem acesso a tudo
  IF is_system_admin(v_user_id) OR is_administracao_geral_member() THEN
    RETURN true;
  END IF;

  -- Obter grupo do PAEE
  SELECT group_id INTO v_paee_group_id
  FROM paees
  WHERE id = paee_uuid;

  IF v_paee_group_id IS NULL THEN
    RETURN false;
  END IF;

  -- Verificar se é o próprio estudante
  IF EXISTS (
    SELECT 1 FROM paees
    WHERE id = paee_uuid 
    AND student_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  -- Verificar se é responsável do estudante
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

  -- Verificar se é coordenador do curso do estudante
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