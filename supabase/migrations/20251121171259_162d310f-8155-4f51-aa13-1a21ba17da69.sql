-- ============================================================================
-- FASE 1B: Ajustar views para professores visualizarem dados dos alunos
-- ============================================================================
-- Objetivo: Permitir que professores vejam estudantes/professores
--           das disciplinas que lecionam, mantendo a segurança
-- ============================================================================

-- 1️⃣ Atualizar view_active_students para incluir alunos de professores
-- ============================================================================
CREATE OR REPLACE VIEW view_active_students 
WITH (security_invoker = true)
AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.birth_date
FROM users u
WHERE u.type = 'Estudante'
  AND (
    -- O próprio usuário pode se ver
    u.id = auth.uid()
    
    -- Admin geral pode ver tudo
    OR is_administracao_geral_admin(get_current_user_email())
    
    -- Coordenador pode ver estudantes dos cursos que coordena
    OR EXISTS (
      SELECT 1 
      FROM user_bonds ub
      INNER JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = u.id
        AND c.coordenador_id = auth.uid()
    )
    
    -- 🆕 Professor pode ver estudantes das disciplinas que leciona
    -- Verifica se o professor logado tem vínculo com a disciplina
    -- e se o estudante também está vinculado à mesma disciplina
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud_student
      INNER JOIN user_disciplines ud_teacher ON ud_teacher.discipline_id = ud_student.discipline_id
      WHERE ud_student.user_id = u.id  -- estudante
        AND ud_teacher.user_id = auth.uid()  -- professor logado
        AND ud_teacher.role IS NOT NULL  -- professor tem role definido
        AND ud_student.active = true
        AND ud_teacher.active = true
    )
    
    -- Usuários com perfis específicos podem ver
    OR EXISTS (
      SELECT 1 
      FROM user_profiles up_viewer
      INNER JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      INNER JOIN user_profiles up_target ON up_target.user_id = u.id
      INNER JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- 2️⃣ Atualizar view_active_teachers para professores verem colegas
-- ============================================================================
CREATE OR REPLACE VIEW view_active_teachers 
WITH (security_invoker = true)
AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.birth_date
FROM users u
WHERE u.type = 'Docente'
  AND (
    -- O próprio professor pode se ver
    u.id = auth.uid()
    
    -- Admin geral pode ver tudo
    OR is_administracao_geral_admin(get_current_user_email())
    
    -- Coordenador pode ver professores dos cursos que coordena
    OR EXISTS (
      SELECT 1 
      FROM user_bonds ub
      INNER JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = u.id
        AND c.coordenador_id = auth.uid()
    )
    
    -- 🆕 Professor pode ver outros professores das mesmas disciplinas
    OR EXISTS (
      SELECT 1
      FROM user_disciplines ud_current
      INNER JOIN user_disciplines ud_other ON ud_other.discipline_id = ud_current.discipline_id
      WHERE ud_other.user_id = u.id  -- outro professor
        AND ud_current.user_id = auth.uid()  -- professor logado
        AND ud_current.role IS NOT NULL  -- professor logado tem role
        AND ud_other.role IS NOT NULL  -- outro professor também tem role
        AND ud_current.active = true
        AND ud_other.active = true
    )
    
    -- Usuários com perfis específicos podem ver
    OR EXISTS (
      SELECT 1 
      FROM user_profiles up_viewer
      INNER JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      INNER JOIN user_profiles up_target ON up_target.user_id = u.id
      INNER JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- ============================================================================
-- COMENTÁRIOS FINAIS
-- ============================================================================
-- ✅ Professores agora podem ver:
--    - Estudantes das disciplinas que lecionam (via user_disciplines)
--    - Outros professores das mesmas disciplinas
--
-- ✅ Lógica implementada:
--    - Professores são identificados por ter role NOT NULL em user_disciplines
--    - Estudantes estão vinculados às mesmas disciplinas via user_disciplines
--    - Join entre professor e estudante pela discipline_id compartilhada
--
-- ✅ Segurança mantida:
--    - SECURITY INVOKER garante que queries rodam com permissões do usuário
--    - Apenas dados relacionados ao contexto do professor são visíveis
--    - Admin e coordenadores mantêm acesso amplo
--    - Usa auth.uid() para melhor performance
--
-- ✅ view_responsibles não foi alterada pois não existe tabela de responsáveis
-- ============================================================================