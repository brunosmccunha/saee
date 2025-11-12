-- ========================================
-- CORREÇÃO DE RECURSÃO INFINITA EM RLS
-- ========================================

-- 1. CRIAR FUNÇÕES SECURITY DEFINER PARA VERIFICAÇÕES
-- Estas funções quebram o ciclo de recursão ao executar fora do contexto RLS

-- Verificar se usuário é professor de um estudante
CREATE OR REPLACE FUNCTION user_is_student_teacher(teacher_id uuid, student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    JOIN pei_disciplines pd ON pd.pei_id = p.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pa.student_id = student_id 
      AND ud.user_id = teacher_id 
      AND ud.active = true
  )
$$;

-- Verificar se usuário é coordenador de um estudante
CREATE OR REPLACE FUNCTION user_is_student_coordinator(coord_id uuid, student_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = student_id 
      AND c.coordenador_id = coord_id 
      AND ub.active = true
  )
$$;

-- Verificar se usuário pode ver um PAEE
CREATE OR REPLACE FUNCTION user_can_view_paee(p_user_id uuid, p_paee_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    has_role(p_user_id, 'system_admin')
    OR has_role(p_user_id, 'clai_admin')
    OR EXISTS (
      SELECT 1 FROM paees WHERE id = p_paee_id AND student_id = p_user_id
    )
    OR EXISTS (
      SELECT 1 FROM paees pa
      JOIN users u ON u.id = pa.student_id
      WHERE pa.id = p_paee_id AND u.responsible_id = p_user_id
    )
    OR EXISTS (
      SELECT 1 FROM courses c 
      JOIN paees pa ON pa.group_id = c.group_id
      WHERE pa.id = p_paee_id AND c.coordenador_id = p_user_id
    )
    OR EXISTS (
      SELECT 1 FROM peis p
      JOIN pei_disciplines pd ON pd.pei_id = p.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE p.paee_id = p_paee_id AND ud.user_id = p_user_id AND ud.active = true
    )
$$;

-- Verificar se usuário pode ver um PEI
CREATE OR REPLACE FUNCTION user_can_view_pei(p_user_id uuid, p_pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    has_role(p_user_id, 'system_admin')
    OR has_role(p_user_id, 'clai_admin')
    OR EXISTS (
      SELECT 1 FROM peis p
      JOIN courses c ON c.id = p.course_id
      WHERE p.id = p_pei_id AND c.coordenador_id = p_user_id
    )
    OR EXISTS (
      SELECT 1 FROM peis p
      JOIN pei_disciplines pd ON pd.pei_id = p.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE p.id = p_pei_id AND ud.user_id = p_user_id AND ud.active = true
    )
    OR EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      WHERE p.id = p_pei_id AND pa.student_id = p_user_id
    )
    OR EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE p.id = p_pei_id AND u.responsible_id = p_user_id
    )
$$;

-- 2. SIMPLIFICAR POLÍTICAS RLS DE USERS
-- Remover políticas problemáticas que causam recursão
DROP POLICY IF EXISTS "teachers_see_discipline_students" ON users;
DROP POLICY IF EXISTS "coordinators_see_course_students" ON users;

-- Criar políticas simplificadas usando funções SECURITY DEFINER
CREATE POLICY "teachers_see_students" ON users
FOR SELECT USING (
  has_role(auth.uid(), 'teacher') AND
  user_is_student_teacher(auth.uid(), users.id)
);

CREATE POLICY "coordinators_see_students" ON users
FOR SELECT USING (
  has_role(auth.uid(), 'coordinator') AND
  user_is_student_coordinator(auth.uid(), users.id)
);

-- 3. SIMPLIFICAR POLÍTICAS RLS DE PAEES
DROP POLICY IF EXISTS "teachers_see_student_paees" ON paees;
DROP POLICY IF EXISTS "guardians_see_minor_paees" ON paees;
DROP POLICY IF EXISTS "coordinators_see_course_paees" ON paees;
DROP POLICY IF EXISTS "students_see_own_paees" ON paees;

-- Política unificada e simplificada para SELECT
CREATE POLICY "users_see_allowed_paees" ON paees
FOR SELECT USING (user_can_view_paee(auth.uid(), paees.id));

-- Manter políticas de gerenciamento (já usam has_role, sem recursão)
-- admins_manage_paees - já existe

-- 4. SIMPLIFICAR POLÍTICAS RLS DE PEIS
DROP POLICY IF EXISTS "teachers_see_discipline_peis" ON peis;
DROP POLICY IF EXISTS "guardians_see_minor_peis" ON peis;
DROP POLICY IF EXISTS "coordinators_see_course_peis" ON peis;
DROP POLICY IF EXISTS "students_see_own_peis" ON peis;

-- Política unificada e simplificada para SELECT
CREATE POLICY "users_see_allowed_peis" ON peis
FOR SELECT USING (user_can_view_pei(auth.uid(), peis.id));

-- Manter políticas de gerenciamento (já usam has_role ou são simples)
-- admins_manage_peis - já existe
-- coordinators_manage_course_peis - já existe

-- ========================================
-- FIM DA CORREÇÃO
-- ========================================