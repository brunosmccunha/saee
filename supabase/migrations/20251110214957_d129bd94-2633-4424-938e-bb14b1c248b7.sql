-- FASE 1: Limpar Políticas RLS Duplicadas e Recursivas

-- 1.1 Limpar peas (remover política antiga duplicada)
DROP POLICY IF EXISTS "Coordenadores podem ver PEAs do curso" ON peas;

-- 1.2 Limpar rais (remover TODAS políticas recursivas antigas)
DROP POLICY IF EXISTS "Coordenadores podem ver RAIs do curso" ON rais;
DROP POLICY IF EXISTS "Coordenadores podem ver RAIs dos seus cursos" ON rais;
DROP POLICY IF EXISTS "Usuários autorizados podem ver RAIs" ON rais;
DROP POLICY IF EXISTS "Docentes podem ver RAIs das suas disciplinas" ON rais;
DROP POLICY IF EXISTS "Docentes podem criar RAIs nas suas disciplinas" ON rais;
DROP POLICY IF EXISTS "Docentes podem atualizar RAIs das suas disciplinas" ON rais;
DROP POLICY IF EXISTS "Responsáveis podem ver RAIs dos menores" ON rais;
DROP POLICY IF EXISTS "rais_insert_authenticated" ON rais;
DROP POLICY IF EXISTS "rais_update_authenticated" ON rais;
DROP POLICY IF EXISTS "rais_delete_authenticated" ON rais;

-- Criar políticas NÃO-RECURSIVAS para rais
CREATE POLICY "Professor vê próprios RAIs"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peas
    WHERE peas.id = rais.pea_id
      AND peas.teacher_id = get_current_user_id()
  )
);

CREATE POLICY "Admin vê todos RAIs"
ON rais FOR SELECT
USING (is_system_admin((auth.jwt() ->> 'email')));

CREATE POLICY "Coordenador vê RAIs do curso"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE pea.id = rais.pea_id
      AND c.coordenador_id = get_current_user_id()
  )
);

CREATE POLICY "Responsável vê RAIs de menores"
ON rais FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pea.id = rais.pea_id
      AND pa.student_id IN (
        SELECT student_id FROM get_user_minor_students(get_current_user_id())
      )
  )
);

-- Políticas de manipulação para rais
CREATE POLICY "Professor pode criar RAIs"
ON rais FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM peas
    WHERE peas.id = rais.pea_id
      AND peas.teacher_id = get_current_user_id()
  )
);

CREATE POLICY "Professor pode atualizar RAIs"
ON rais FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM peas
    WHERE peas.id = rais.pea_id
      AND peas.teacher_id = get_current_user_id()
  )
);

CREATE POLICY "Admin pode gerenciar RAIs"
ON rais FOR ALL
USING (is_system_admin((auth.jwt() ->> 'email')));

-- 1.3 Limpar pei_disciplines (remover política recursiva)
DROP POLICY IF EXISTS "Usuários autorizados podem ver disciplinas PEI" ON pei_disciplines;
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar disciplinas PEI" ON pei_disciplines;
DROP POLICY IF EXISTS "Usuários autorizados podem deletar disciplinas PEI" ON pei_disciplines;
DROP POLICY IF EXISTS "Usuários autorizados podem inserir disciplinas PEI" ON pei_disciplines;

-- Criar políticas NÃO-RECURSIVAS para pei_disciplines
CREATE POLICY "Coordenador vê disciplinas PEI do curso"
ON pei_disciplines FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = pei_disciplines.pei_id
      AND c.coordenador_id = get_current_user_id()
  )
);

CREATE POLICY "Professor vê disciplinas que leciona"
ON pei_disciplines FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_disciplines ud
    WHERE ud.discipline_id = pei_disciplines.discipline_id
      AND ud.user_id = get_current_user_id()
      AND ud.active = true
  )
);

CREATE POLICY "Admin vê todas disciplinas PEI"
ON pei_disciplines FOR SELECT
USING (is_system_admin((auth.jwt() ->> 'email')));

CREATE POLICY "Estudante vê disciplinas do próprio PEI"
ON pei_disciplines FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_disciplines.pei_id
      AND pa.student_id = get_current_user_id()
  )
);

CREATE POLICY "Responsável vê disciplinas PEI de menores"
ON pei_disciplines FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_disciplines.pei_id
      AND pa.student_id IN (
        SELECT student_id FROM get_user_minor_students(get_current_user_id())
      )
  )
);

-- Políticas de manipulação para pei_disciplines
CREATE POLICY "Coordenador pode gerenciar disciplinas PEI"
ON pei_disciplines FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = pei_disciplines.pei_id
      AND c.coordenador_id = get_current_user_id()
  )
);

CREATE POLICY "Admin pode gerenciar disciplinas PEI"
ON pei_disciplines FOR ALL
USING (is_system_admin((auth.jwt() ->> 'email')))