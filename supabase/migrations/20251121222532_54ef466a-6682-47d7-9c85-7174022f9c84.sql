-- ========================================
-- CORREÇÃO: Remover políticas com recursão infinita
-- ========================================

-- Remove políticas problemáticas
DROP POLICY IF EXISTS "group_admins_view_group_course_disciplines" ON course_disciplines;
DROP POLICY IF EXISTS "group_admins_view_group_teachers" ON user_disciplines;

-- ========================================
-- SECURITY DEFINER FUNCTIONS (sem recursão)
-- ========================================

-- Função 1: Verificar se usuário pode ver course_disciplines
CREATE OR REPLACE FUNCTION user_can_view_course_discipline(cd_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Admin Geral: acesso total
  IF EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
    AND g.name = 'Administração Geral'
  ) THEN
    RETURN true;
  END IF;
  
  -- Coordenador do curso
  IF EXISTS (
    SELECT 1 FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.id = cd_id AND c.coordenador_id = auth.uid()
  ) THEN
    RETURN true;
  END IF;
  
  -- Admin do grupo ao qual o curso pertence
  IF EXISTS (
    SELECT 1 FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE cd.id = cd_id
    AND c.group_id = p.group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;

-- Função 2: Verificar se usuário pode ver user_disciplines (docentes)
CREATE OR REPLACE FUNCTION user_can_view_user_discipline(ud_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
BEGIN
  -- Admin Geral: acesso total
  IF EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
    AND g.name = 'Administração Geral'
  ) THEN
    RETURN true;
  END IF;
  
  -- É o próprio docente
  IF EXISTS (
    SELECT 1 FROM user_disciplines ud
    WHERE ud.id = ud_id AND ud.user_id = auth.uid()
  ) THEN
    RETURN true;
  END IF;
  
  -- Admin do grupo ao qual a disciplina pertence
  IF EXISTS (
    SELECT 1 FROM user_disciplines ud
    JOIN disciplines d ON d.id = ud.discipline_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE ud.id = ud_id
    AND d.group_id = p.group_id
    AND p.name IN ('Administradores', 'CLAI')
  ) THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;

-- ========================================
-- POLÍTICAS RLS CORRETAS (sem recursão)
-- ========================================

-- Política para course_disciplines usando security definer function
CREATE POLICY "group_admins_view_group_course_disciplines_v2"
ON course_disciplines
FOR SELECT
TO authenticated
USING (user_can_view_course_discipline(id));

-- Política para user_disciplines usando security definer function
CREATE POLICY "group_admins_view_group_teachers_v2"
ON user_disciplines
FOR SELECT
TO authenticated
USING (user_can_view_user_discipline(id));