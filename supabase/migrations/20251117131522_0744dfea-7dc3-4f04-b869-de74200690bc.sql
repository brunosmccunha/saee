-- FASE 4: Adicionar políticas RLS para Responsáveis acessarem dados dos filhos

-- Política para Responsáveis verem PEIs dos filhos
CREATE POLICY "Responsáveis podem ver PEIs dos filhos"
ON peis FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON pa.student_id = u.id
    WHERE pa.id = peis.paee_id
    AND u.responsible_id = auth.uid()
  )
);

-- Política para Responsáveis verem PEAs dos filhos
CREATE POLICY "Responsáveis podem ver PEAs dos filhos"
ON peas FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peis p ON pd.pei_id = p.id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON pa.student_id = u.id
    WHERE pd.id = peas.pei_discipline_id
    AND u.responsible_id = auth.uid()
  )
);

-- Política para Responsáveis verem RAIs dos filhos
CREATE POLICY "Responsáveis podem ver RAIs dos filhos"
ON rais FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN peis p ON pd.pei_id = p.id
    JOIN paees pa ON pa.id = p.paee_id
    JOIN users u ON pa.student_id = u.id
    WHERE pea.id = rais.pea_id
    AND u.responsible_id = auth.uid()
  )
);

-- Política para Responsáveis verem módulos PAEE dos filhos
CREATE POLICY "Responsáveis podem ver módulos PAEE dos filhos"
ON paee_modules FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON pa.student_id = u.id
    WHERE pa.id = paee_modules.paee_id
    AND u.responsible_id = auth.uid()
  )
);

COMMENT ON POLICY "Responsáveis podem ver PEIs dos filhos" ON peis IS 'Permite que responsáveis visualizem PEIs dos estudantes sob sua responsabilidade';
COMMENT ON POLICY "Responsáveis podem ver PEAs dos filhos" ON peas IS 'Permite que responsáveis visualizem PEAs dos estudantes sob sua responsabilidade';
COMMENT ON POLICY "Responsáveis podem ver RAIs dos filhos" ON rais IS 'Permite que responsáveis visualizem RAIs dos estudantes sob sua responsabilidade';
COMMENT ON POLICY "Responsáveis podem ver módulos PAEE dos filhos" ON paee_modules IS 'Permite que responsáveis visualizem módulos PAEE dos estudantes sob sua responsabilidade';