-- ============================================================================
-- FASE 1C: Correções Críticas de RLS (CORRIGIDO COM ESTRUTURA REAL)
-- ============================================================================
-- 1. Criar policies RLS para paee_modules (estava sem policies)
-- 2. Corrigir views de professores para filtrar melhor por role='Docente'
-- ============================================================================
-- CORREÇÕES APLICADAS:
-- - user_disciplines usa user_id + role (não tem teacher_id)
-- - users não tem active nem deleted_at como filtro global
-- - Mantém estrutura similar às views existentes
-- ============================================================================

-- ============================================================================
-- PARTE 1: POLICIES RLS PARA paee_modules
-- ============================================================================

-- Policy 1: Admins de Administração Geral têm acesso total
CREATE POLICY "Admins Geral: acesso total paee_modules"
ON paee_modules FOR ALL
USING (is_administracao_geral_admin(auth.uid()));

-- Policy 2: Admins e CLAI do grupo do PAEE
CREATE POLICY "Admins/CLAI: acesso paee_modules do grupo"
ON paee_modules FOR ALL
USING (
  EXISTS (
    SELECT 1 
    FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = paee_modules.paee_id
      AND p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- Policy 3: Coordenadores podem visualizar módulos de PAEEs dos seus cursos
CREATE POLICY "Coordenadores: visualizar paee_modules do curso"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM paees pa
    JOIN users student ON student.id = pa.student_id
    JOIN user_bonds ub ON ub.user_id = student.id
    JOIN courses c ON c.id = ub.course_id
    WHERE pa.id = paee_modules.paee_id
      AND c.coordenador_id = auth.uid()
      AND ub.active = true
  )
);

-- Policy 4: Responsáveis podem visualizar módulos dos filhos
CREATE POLICY "Responsáveis: visualizar paee_modules do filho"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = paee_modules.paee_id
      AND u.responsible_id = auth.uid()
  )
);

-- Policy 5: Estudantes podem visualizar seus próprios módulos
CREATE POLICY "Estudantes: visualizar próprios paee_modules"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM paees pa
    WHERE pa.id = paee_modules.paee_id
      AND pa.student_id = auth.uid()
  )
);

-- Policy 6: Professores podem visualizar módulos de estudantes das suas disciplinas
CREATE POLICY "Professores: visualizar paee_modules dos alunos"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud_teacher ON ud_teacher.discipline_id = pd.discipline_id
    WHERE pa.id = paee_modules.paee_id
      AND ud_teacher.user_id = auth.uid()
      AND ud_teacher.role = 'Docente'
      AND ud_teacher.active = true
  )
);

-- Policy 7: Coordenadores de PEI podem editar módulos
CREATE POLICY "Coordenadores PEI: editar paee_modules"
ON paee_modules FOR ALL
USING (
  EXISTS (
    SELECT 1 
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    WHERE pa.id = paee_modules.paee_id
      AND pei.coordinator_id = auth.uid()
  )
);

-- ============================================================================
-- PARTE 2: CORRIGIR VIEWS DE PROFESSORES
-- ============================================================================

-- Recriar view_active_students com melhor filtro para professores
DROP VIEW IF EXISTS view_active_students CASCADE;

CREATE OR REPLACE VIEW view_active_students 
WITH (security_invoker = true) AS
SELECT DISTINCT u.id, u.name, u.email, u.identifier, u.type, u.birth_date, u.responsible_id
FROM users u
WHERE u.type = 'Estudante'
  AND (
    -- O próprio estudante
    u.id = auth.uid()
    
    -- Admin de Administração Geral
    OR is_administracao_geral_admin(get_current_user_email())
    
    -- Coordenador do curso do estudante
    OR EXISTS (
      SELECT 1
      FROM user_bonds ub
      JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = u.id
        AND c.coordenador_id = auth.uid()
    )
    
    -- ✅ CORRIGIDO: Professor que leciona para o estudante
    -- Filtro EXPLÍCITO por role='Docente' do professor
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud_student
      JOIN user_disciplines ud_teacher ON ud_teacher.discipline_id = ud_student.discipline_id
      WHERE ud_student.user_id = u.id
        AND ud_teacher.user_id = auth.uid()
        AND ud_teacher.role = 'Docente'  -- ✅ FILTRO EXPLÍCITO!
        AND ud_student.active = true
        AND ud_teacher.active = true
    )
    
    -- Admin/CLAI do mesmo grupo
    OR EXISTS (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
        AND p_viewer.group_id = p_target.group_id
    )
    
    -- Responsável do estudante
    OR u.responsible_id = auth.uid()
  );

-- Recriar view_active_teachers com melhor filtro
DROP VIEW IF EXISTS view_active_teachers CASCADE;

CREATE OR REPLACE VIEW view_active_teachers 
WITH (security_invoker = true) AS
SELECT DISTINCT u.id, u.name, u.email, u.identifier, u.type
FROM users u
WHERE u.type = 'Docente'
  AND (
    -- O próprio professor
    u.id = auth.uid()
    
    -- Admin de Administração Geral
    OR is_administracao_geral_admin(get_current_user_email())
    
    -- Coordenador que vê professores do curso
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud
      JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
      JOIN course_periods cp ON cp.id = cd.course_period_id
      JOIN courses c ON c.id = cp.course_id
      WHERE ud.user_id = u.id
        AND ud.role = 'Docente'
        AND c.coordenador_id = auth.uid()
        AND ud.active = true
    )
    
    -- ✅ CORRIGIDO: Professor que leciona as mesmas disciplinas
    -- Filtro EXPLÍCITO por role='Docente' em ambos os lados
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud_target
      JOIN user_disciplines ud_viewer ON ud_viewer.discipline_id = ud_target.discipline_id
      WHERE ud_target.user_id = u.id
        AND ud_target.role = 'Docente'  -- ✅ FILTRO EXPLÍCITO!
        AND ud_viewer.user_id = auth.uid()
        AND ud_viewer.role = 'Docente'  -- ✅ FILTRO EXPLÍCITO!
        AND ud_target.active = true
        AND ud_viewer.active = true
    )
    
    -- Admin/CLAI de qualquer grupo
    OR EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = auth.uid()
        AND p.name IN ('Administrador', 'Administradores', 'CLAI')
    )
  );

-- ============================================================================
-- COMENTÁRIOS FINAIS
-- ============================================================================
-- ✅ 7 Policies criadas para paee_modules (desbloqueia acesso)
-- ✅ Views corrigidas com filtro EXPLÍCITO por role='Docente'
-- ✅ Mantida compatibilidade com estrutura existente
-- ============================================================================