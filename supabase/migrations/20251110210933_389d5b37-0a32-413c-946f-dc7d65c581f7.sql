-- Migração: Adicionar políticas RLS para coordenadores em PEAs
-- Objetivo: Permitir que coordenadores vejam PEAs dos cursos que coordenam

-- 1. Política para pei_disciplines
CREATE POLICY "Coordenadores podem ver pei_disciplines dos seus cursos"
ON pei_disciplines FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM peis
    WHERE peis.id = pei_disciplines.pei_id
      AND (
        -- Coordenador do PEI
        peis.coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
        OR
        -- Coordenador do curso
        peis.course_id IN (
          SELECT id FROM courses 
          WHERE coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
        )
        OR
        -- Admin do sistema
        is_system_admin((auth.jwt() ->> 'email'))
      )
  )
);

-- 2. Política para paees (coordenadores)
CREATE POLICY "Coordenadores podem ver paees dos seus cursos"
ON paees FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM peis
    WHERE peis.paee_id = paees.id
      AND (
        -- Coordenador do curso
        peis.course_id IN (
          SELECT id FROM courses 
          WHERE coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
        )
        OR
        -- Admin do sistema
        is_system_admin((auth.jwt() ->> 'email'))
      )
  )
);

-- 3. Política para users (coordenadores verem estudantes)
CREATE POLICY "Coordenadores podem ver estudantes dos seus cursos"
ON users FOR SELECT
USING (
  type = 'Estudante' AND (
    EXISTS (
      SELECT 1 
      FROM paees
      JOIN peis ON peis.paee_id = paees.id
      WHERE paees.student_id = users.id
        AND (
          -- Coordenador do curso
          peis.course_id IN (
            SELECT id FROM courses 
            WHERE coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
          )
          OR
          -- Admin do sistema
          is_system_admin((auth.jwt() ->> 'email'))
        )
    )
  )
);