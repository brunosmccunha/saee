-- ============================================
-- CORREÇÃO COMPLETA: Políticas RLS para Coordenadores de Curso
-- ============================================

-- 1️⃣ PEIS: Coordenadores do curso podem ver PEIs do curso
CREATE POLICY "Coordenadores do curso podem ver PEIs do curso" ON peis
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM courses c
    JOIN users u ON u.id = c.coordenador_id
    WHERE c.id = peis.course_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 2️⃣ PEAS: Coordenadores podem ver PEAs das disciplinas do curso
CREATE POLICY "Coordenadores podem ver PEAs do curso" ON peas
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    JOIN users u ON u.id = c.coordenador_id
    WHERE pd.id = peas.pei_discipline_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 3️⃣ RAIS: Coordenadores podem ver RAIs do curso
CREATE POLICY "Coordenadores podem ver RAIs do curso" ON rais
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    JOIN users u ON u.id = c.coordenador_id
    WHERE p.id = rais.pea_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 4️⃣ PAEES: Coordenadores podem ver PAEEs que têm PEI no seu curso
CREATE POLICY "Coordenadores podem ver PAEEs do curso" ON paees
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    JOIN users u ON u.id = c.coordenador_id
    WHERE pei.paee_id = paees.id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 5️⃣ DISCIPLINES: Coordenadores podem ver disciplinas do curso
CREATE POLICY "Coordenadores podem ver disciplinas do curso" ON disciplines
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM courses c
    JOIN course_periods cp ON cp.course_id = c.id
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN users u ON u.id = c.coordenador_id
    WHERE cd.discipline_id = disciplines.id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- 6️⃣ ATUALIZAR FUNÇÃO get_deadline_alerts_enriched
CREATE OR REPLACE FUNCTION get_deadline_alerts_enriched()
RETURNS SETOF deadline_alerts_enriched
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT dae.* 
  FROM deadline_alerts_enriched dae
  WHERE 
    -- Filtrar por responsável OU coordenador OU coordenador do curso OU admin
    dae.responsavel_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
    OR dae.coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
    OR EXISTS (
      -- Coordenadores de curso podem ver alertas do curso
      SELECT 1 FROM courses c
      JOIN users u ON u.id = c.coordenador_id
      WHERE u.email = (auth.jwt() ->> 'email')
        AND (
          -- Alertas de PEIs do curso
          (dae.tipo = 'PEI' AND EXISTS (
            SELECT 1 FROM peis WHERE id = dae.registro_id AND course_id = c.id
          ))
          OR
          -- Alertas de PEAs do curso
          (dae.tipo = 'PEA' AND EXISTS (
            SELECT 1 FROM peas pea
            JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
            JOIN peis pei ON pei.id = pd.pei_id
            WHERE pea.id = dae.registro_id AND pei.course_id = c.id
          ))
          OR
          -- Alertas de RAIs do curso
          (dae.tipo = 'RAI' AND EXISTS (
            SELECT 1 FROM rais r
            JOIN peas pea ON pea.id = r.pea_id
            JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
            JOIN peis pei ON pei.id = pd.pei_id
            WHERE r.id = dae.registro_id AND pei.course_id = c.id
          ))
        )
    )
    OR is_system_admin((auth.jwt() ->> 'email'))
  ORDER BY dae.prazo_vencimento ASC;
$function$;