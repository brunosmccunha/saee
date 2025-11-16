-- ========================================
-- CORREÇÃO DEFINITIVA PAEE - PARTE 2: SELECT POLICY E ÍNDICES
-- Problema: Policy SELECT usa função que causa overhead
-- Solução: SQL direto + índices de performance
-- ========================================

-- 1. Substituir política de SELECT por SQL direto (muito mais rápido)
DROP POLICY IF EXISTS unified_paees_access ON paees;

CREATE POLICY unified_paees_access ON paees
  FOR SELECT
  TO public
  USING (
    -- System admins veem tudo
    is_system_admin(auth.uid())
    OR
    -- Admins e CLAI do grupo veem PAEEs do grupo
    user_is_group_admin(auth.uid(), group_id)
    OR
    -- Estudante vê seu próprio PAEE
    student_id = auth.uid()
    OR
    -- Responsável vê PAEE de seus menores
    EXISTS (
      SELECT 1 FROM users u
      WHERE u.id = paees.student_id
        AND u.responsible_id = auth.uid()
    )
    OR
    -- Coordenadores e docentes veem PAEEs de seus cursos
    EXISTS (
      SELECT 1 FROM peis p
      WHERE p.paee_id = paees.id
        AND (
          p.coordinator_id = auth.uid()
          OR EXISTS (
            SELECT 1 FROM pei_disciplines pd
            JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
            WHERE pd.pei_id = p.id
              AND ud.user_id = auth.uid()
              AND ud.active = true
          )
        )
    )
  );

-- 2. Adicionar índices para otimizar queries
CREATE INDEX IF NOT EXISTS idx_paees_student_id ON paees(student_id);
CREATE INDEX IF NOT EXISTS idx_paees_group_id ON paees(group_id);
CREATE INDEX IF NOT EXISTS idx_peis_paee_id ON peis(paee_id);
CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id ON pei_disciplines(pei_id);
CREATE INDEX IF NOT EXISTS idx_user_disciplines_user_id ON user_disciplines(user_id);
CREATE INDEX IF NOT EXISTS idx_user_disciplines_discipline_id ON user_disciplines(discipline_id);