-- ============================================================================
-- CORREÇÃO: Permitir Administradores de Grupo verem dados de cursos
-- ============================================================================
-- Problema: Admins de grupo (ex: João Pessoa) não conseguem ver disciplinas
-- e docentes nos cards de estatísticas do CourseHierarchyDialog
-- 
-- Solução: Criar policies RLS para course_disciplines e user_disciplines
-- que permitem acesso baseado no group_id do curso/disciplina
-- ============================================================================

-- 1️⃣ Permitir admins de grupo ver course_disciplines do seu grupo
CREATE POLICY "group_admins_view_group_course_disciplines"
ON course_disciplines
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM course_periods cp
    JOIN courses c ON c.id = cp.course_id
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE cp.id = course_disciplines.course_period_id
    AND c.group_id = p.group_id
    AND p.name IN ('Administradores', 'CLAI')
  )
);

-- 2️⃣ Permitir admins de grupo ver user_disciplines (docentes) do seu grupo
CREATE POLICY "group_admins_view_group_teachers"
ON user_disciplines
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM disciplines d
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = user_disciplines.discipline_id
    AND d.group_id = p.group_id
    AND p.name IN ('Administradores', 'CLAI')
  )
);

-- 3️⃣ Atualizar função user_can_view_demand para incluir admins de grupo
CREATE OR REPLACE FUNCTION user_can_view_demand(demand_id uuid, user_email text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_user_id uuid;
BEGIN
  -- Obter ID do usuário pelo email
  SELECT id INTO v_user_id FROM users WHERE email = user_email;
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;

  -- ✅ 1. Criador ou responsável pela demanda
  IF EXISTS (
    SELECT 1 FROM demands
    WHERE id = demand_id
    AND (created_by = v_user_id OR assigned_to = v_user_id)
  ) THEN
    RETURN true;
  END IF;

  -- ✅ 2. Acesso via group_id direto da demanda
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN user_profiles up ON up.user_id = v_user_id
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = demand_id
    AND d.group_id = p.group_id
  ) THEN
    RETURN true;
  END IF;

  -- ✅ 3. Administradores de grupo veem demandas do grupo (via PAEE ou direta)
  IF EXISTS (
    SELECT 1 FROM demands d
    LEFT JOIN paees pa ON pa.id = d.paee_id
    INNER JOIN user_profiles up ON up.user_id = v_user_id
    INNER JOIN profiles p ON p.id = up.profile_id
    WHERE d.id = demand_id
    AND p.name = 'Administradores'
    AND (
      d.group_id = p.group_id
      OR pa.group_id = p.group_id
    )
  ) THEN
    RETURN true;
  END IF;

  -- ✅ 4. Acesso via PAEE (estudante ou responsável)
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN paees pa ON pa.id = d.paee_id
    LEFT JOIN responsibles r ON r.student_id = pa.student_id
    WHERE d.id = demand_id
    AND (pa.student_id = v_user_id OR r.responsible_id = v_user_id)
  ) THEN
    RETURN true;
  END IF;

  -- ✅ 5. Acesso via PEI (professor da disciplina)
  IF EXISTS (
    SELECT 1 FROM demands d
    INNER JOIN peis pei ON pei.id = d.pei_id
    INNER JOIN pei_disciplines pd ON pd.pei_id = pei.id
    INNER JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE d.id = demand_id
    AND ud.user_id = v_user_id
  ) THEN
    RETURN true;
  END IF;

  RETURN false;
END;
$$;