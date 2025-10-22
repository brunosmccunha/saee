-- ============================================
-- REESTRUTURAÇÃO COMPLETA PAEE/PEI/PEA/RAI
-- Parte 1: Remover dependências e modificar tabelas existentes
-- ============================================

-- 1. REMOVER POLICIES QUE DEPENDEM DAS COLUNAS A SEREM DELETADAS

-- Policies da tabela peis que usam teacher_id
DROP POLICY IF EXISTS "Usuários autenticados podem ver PEIs do seu grupo" ON peis;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários autenticados podem criar PEIs" ON peis;

-- Policies da tabela pei_modules que usam teacher_id de peis
DROP POLICY IF EXISTS "Usuários autenticados podem ver módulos dos PEIs do seu grupo" ON pei_modules;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir módulos PEI" ON pei_modules;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar módulos PEI" ON pei_modules;

-- 2. MODIFICAR TABELA paees
-- Remover coluna course_semester_id (PAEE não deve estar vinculado a curso/semestre)
ALTER TABLE paees DROP COLUMN IF EXISTS course_semester_id;

-- Adicionar constraint de unicidade (1 PAEE por estudante)
ALTER TABLE paees DROP CONSTRAINT IF EXISTS unique_paee_per_student;
ALTER TABLE paees ADD CONSTRAINT unique_paee_per_student UNIQUE (student_id);

COMMENT ON TABLE paees IS 'PAEE - Plano de Atendimento Educacional Especializado. Um por estudante, preenchido pelo perfil CLAI.';

-- 3. MODIFICAR TABELA peis
-- Remover colunas antigas que não fazem sentido
ALTER TABLE peis DROP COLUMN IF EXISTS discipline_id;
ALTER TABLE peis DROP COLUMN IF EXISTS teacher_id;
ALTER TABLE peis DROP COLUMN IF EXISTS needs_pei;

-- Adicionar coluna coordinator_id (coordenador que preenche o PEI)
ALTER TABLE peis ADD COLUMN IF NOT EXISTS coordinator_id uuid REFERENCES users(id);

-- Adicionar constraint de unicidade (1 PEI por PAEE+Curso+Semestre)
ALTER TABLE peis DROP CONSTRAINT IF EXISTS unique_pei_per_paee_semester;
ALTER TABLE peis ADD CONSTRAINT unique_pei_per_paee_semester UNIQUE (paee_id, course_semester_id);

COMMENT ON TABLE peis IS 'PEI - Plano Educacional Individualizado. Vinculado a PAEE + Curso + Semestre. Preenchido pelo coordenador de curso.';

-- 4. RECRIAR POLICIES PARA peis E pei_modules COM NOVA ESTRUTURA

CREATE POLICY "Usuários podem ver PEIs do seu grupo"
  ON peis FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = peis.paee_id
        AND (p.group_id = get_user_group_id(auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Coordenadores podem criar PEIs"
  ON peis FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = peis.paee_id
        AND (p.group_id = get_user_group_id(auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Coordenadores podem atualizar PEIs"
  ON peis FOR UPDATE
  USING (
    coordinator_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
    OR is_system_admin(auth.jwt() ->> 'email')
  );

CREATE POLICY "Usuários podem ver módulos dos PEIs do seu grupo"
  ON pei_modules FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees p ON p.id = pei.paee_id
      WHERE pei.id = pei_modules.pei_id
        AND (p.group_id = get_user_group_id(auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Coordenadores podem inserir módulos PEI"
  ON pei_modules FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees p ON p.id = pei.paee_id
      WHERE pei.id = pei_modules.pei_id
        AND (p.group_id = get_user_group_id(auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Coordenadores podem atualizar módulos PEI"
  ON pei_modules FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees p ON p.id = pei.paee_id
      WHERE pei.id = pei_modules.pei_id
        AND (p.group_id = get_user_group_id(auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );