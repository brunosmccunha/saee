-- =====================================================================
-- FASE 1C+ - Correção das Views de Professores (VERSÃO FINAL SIMPLIFICADA)
-- =====================================================================

-- 1. Recriar view_active_students com lógica corrigida para professores
-- =====================================================================
DROP VIEW IF EXISTS view_active_students CASCADE;

CREATE OR REPLACE VIEW view_active_students 
WITH (security_invoker = true) AS
SELECT DISTINCT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.birth_date,
  u.responsible_id
FROM users u
WHERE u.type = 'Estudante'
  AND (
    -- Próprio estudante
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
    
    -- ✅ Professor que leciona para o estudante (CORRIGIDO)
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud_student
      JOIN user_disciplines ud_teacher 
        ON ud_teacher.discipline_id = ud_student.discipline_id
      WHERE ud_student.user_id = u.id
        AND ud_teacher.user_id = auth.uid()  -- ✅ CORRIGIDO
        AND ud_teacher.role = 'Docente'      -- ✅ CORRIGIDO
        AND ud_student.active = true
        AND ud_teacher.active = true
    )
    
    -- CLAI ou Admin do mesmo grupo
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

COMMENT ON VIEW view_active_students IS 'Lista estudantes ativos visíveis para o usuário logado (CORRIGIDO: professores usam user_id + role=Docente)';


-- 2. Recriar view_active_teachers com lógica corrigida
-- =====================================================================
DROP VIEW IF EXISTS view_active_teachers CASCADE;

CREATE OR REPLACE VIEW view_active_teachers 
WITH (security_invoker = true) AS
SELECT DISTINCT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type
FROM users u
WHERE (
    -- Admin de Administração Geral
    is_administracao_geral_admin(get_current_user_email())
    
    -- ✅ Professor que leciona na mesma disciplina (CORRIGIDO)
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud1
      JOIN user_disciplines ud2 
        ON ud2.discipline_id = ud1.discipline_id
      WHERE ud1.user_id = u.id
        AND ud1.role = 'Docente'
        AND ud1.active = true
        AND ud2.user_id = auth.uid()  -- ✅ CORRIGIDO
        AND ud2.role = 'Docente'       -- ✅ CORRIGIDO
        AND ud2.active = true
    )
    
    -- CLAI ou Admin do mesmo grupo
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
  );

COMMENT ON VIEW view_active_teachers IS 'Lista professores visíveis para o usuário logado (CORRIGIDO: usa user_id + role=Docente)';


-- 3. Verificar permissões
-- =====================================================================
GRANT SELECT ON view_active_students TO authenticated;
GRANT SELECT ON view_active_teachers TO authenticated;