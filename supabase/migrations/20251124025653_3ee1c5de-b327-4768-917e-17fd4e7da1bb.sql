-- ========================================
-- SECURITY DEFINER FUNCTIONS: Resolver problemas de Giovanni
-- Data: 2025-11-24
-- Objetivo: Evitar recursão RLS e timeouts em consultas de coordenadores
-- ========================================

-- Dropar função existente que tem assinatura diferente (1 parâmetro)
DROP FUNCTION IF EXISTS is_coordinator_of_student(UUID);

-- Dropar outras funções se existirem
DROP FUNCTION IF EXISTS is_coordinator_of_course(UUID, UUID);
DROP FUNCTION IF EXISTS is_coordinator_of_discipline(UUID, UUID);

-- ========================================
-- FUNÇÃO 1: Verificar se usuário coordena um curso
-- ========================================
CREATE FUNCTION is_coordinator_of_course(
  _user_id UUID,
  _course_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM courses
    WHERE id = _course_id
      AND coordenador_id = _user_id
  );
$$;

COMMENT ON FUNCTION is_coordinator_of_course IS 'Verifica se um usuário é coordenador de um curso específico. SECURITY DEFINER bypassa RLS para evitar recursão infinita.';

-- ========================================
-- FUNÇÃO 2: Verificar se coordenador é responsável pelo curso de um estudante
-- ========================================
CREATE FUNCTION is_coordinator_of_student(
  _coordinator_id UUID,
  _student_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = _student_id
      AND ub.active = true
      AND c.coordenador_id = _coordinator_id
  );
$$;

COMMENT ON FUNCTION is_coordinator_of_student IS 'Verifica se um coordenador é responsável pelo curso ao qual o estudante está vinculado. SECURITY DEFINER bypassa RLS.';

-- ========================================
-- FUNÇÃO 3: Verificar se disciplina pertence a curso coordenado pelo usuário
-- ========================================
CREATE FUNCTION is_coordinator_of_discipline(
  _coordinator_id UUID,
  _discipline_id UUID
)
RETURNS BOOLEAN
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = _discipline_id
      AND cd.active = true
      AND c.coordenador_id = _coordinator_id
  );
$$;

COMMENT ON FUNCTION is_coordinator_of_discipline IS 'Verifica se uma disciplina pertence a algum curso coordenado pelo usuário. SECURITY DEFINER bypassa RLS.';

-- ========================================
-- POLÍTICA 1: Coordenadores veem estudantes dos seus cursos
-- ========================================
CREATE POLICY "coordinators_view_students_via_function"
ON users
FOR SELECT
TO authenticated
USING (
  type = 'Estudante'
  AND is_coordinator_of_student(auth.uid(), id)
);

-- ========================================
-- POLÍTICA 2: Substituir política problemática em paee_modules
-- ========================================
-- Remover política que causava timeout (4 JOINs pesados)
DROP POLICY IF EXISTS "Coordenadores: visualizar paee_modules do curso" ON paee_modules;

-- Nova política usando SECURITY DEFINER function
CREATE POLICY "coordinators_view_paee_modules_fast"
ON paee_modules
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = paee_modules.paee_id
      AND is_coordinator_of_student(auth.uid(), pa.student_id)
  )
);

-- ========================================
-- POLÍTICA 3: Coordenadores veem disciplinas dos seus cursos
-- ========================================
CREATE POLICY "coordinators_view_disciplines_via_function"
ON disciplines
FOR SELECT
TO authenticated
USING (
  is_coordinator_of_discipline(auth.uid(), id)
);

-- ========================================
-- POLÍTICA 4: Coordenadores veem docentes das disciplinas dos seus cursos
-- ========================================
CREATE POLICY "coordinators_view_teachers_via_function"
ON users
FOR SELECT
TO authenticated
USING (
  type IN ('Docente', 'Servidor')
  AND EXISTS (
    SELECT 1
    FROM user_disciplines ud
    WHERE ud.user_id = users.id
      AND ud.active = true
      AND is_coordinator_of_discipline(auth.uid(), ud.discipline_id)
  )
);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Giovanni acessa PAEE consolidated sem timeout
-- ✅ Dados do estudante aparecem (Alícia Thaís)
-- ✅ Módulos PAEE carregam corretamente
-- ✅ Cards de disciplinas preenchidos em /cursos
-- ✅ Cards de docentes preenchidos em /cursos
-- ✅ Sem recursão RLS infinita
-- ✅ Performance otimizada (funções executam 1x, não recursivamente)
-- ========================================