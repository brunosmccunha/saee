-- Expandir deadline_alerts_view para incluir docentes (teacher_id)
-- Permite que professores vejam alertas de prazos das disciplinas que lecionam

DROP VIEW IF EXISTS public.deadline_alerts_view CASCADE;

CREATE VIEW public.deadline_alerts_view
WITH (security_invoker = true) AS
SELECT DISTINCT
  dae.id,
  dae.tipo,
  dae.registro_id,
  dae.responsavel_id,
  dae.coordenador_id,
  dae.prazo_vencimento,
  dae.dias_ate_vencimento,
  dae.status,
  dae.criado_em,
  dae.atualizado_em,
  u_resp.name AS responsavel_nome,
  u_est.name AS estudante_nome,
  u_est.identifier AS estudante_identifier,
  c.name AS curso_nome,
  cp.period_number AS periodo,
  pei.turno,
  -- Buscar disciplina via subquery para evitar duplicatas
  CASE
    WHEN dae.tipo = 'PEA' THEN (
      SELECT d.name FROM peas pea
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN disciplines d ON d.id = pd.discipline_id
      WHERE pea.id = dae.registro_id
      LIMIT 1
    )
    WHEN dae.tipo = 'RAI' THEN (
      SELECT d.name FROM rais rai
      JOIN peas pea ON pea.id = rai.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN disciplines d ON d.id = pd.discipline_id
      WHERE rai.id = dae.registro_id
      LIMIT 1
    )
    ELSE (
      SELECT d.name FROM pei_disciplines pd
      JOIN disciplines d ON d.id = pd.discipline_id
      WHERE pd.pei_id = pei.id
      LIMIT 1
    )
  END AS disciplina_nome
FROM deadline_alerts dae
LEFT JOIN users u_resp ON u_resp.id = dae.responsavel_id
LEFT JOIN peis pei ON (
  (dae.tipo = 'PEI' AND dae.registro_id = pei.id)
  OR (dae.tipo = 'PEA' AND EXISTS (
    SELECT 1 FROM peas pea
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE pea.id = dae.registro_id AND pd.pei_id = pei.id
  ))
  OR (dae.tipo = 'RAI' AND EXISTS (
    SELECT 1 FROM rais rai
    JOIN peas pea ON pea.id = rai.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    WHERE rai.id = dae.registro_id AND pd.pei_id = pei.id
  ))
)
LEFT JOIN paees pa ON pa.id = pei.paee_id
LEFT JOIN users u_est ON u_est.id = pa.student_id
LEFT JOIN courses c ON c.id = pei.course_id
LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
WHERE
  is_system_admin(auth.uid())
  OR dae.responsavel_id = auth.uid()
  OR dae.coordenador_id = auth.uid()
  -- Permitir que docentes vejam alertas de PEA onde são teacher_id
  OR (
    dae.tipo = 'PEA'
    AND EXISTS (
      SELECT 1
      FROM peas pea
      WHERE pea.id = dae.registro_id
        AND pea.teacher_id = auth.uid()
    )
  )
  -- Permitir que docentes vejam alertas de RAI vinculados aos seus PEAs
  OR (
    dae.tipo = 'RAI'
    AND EXISTS (
      SELECT 1
      FROM rais rai
      JOIN peas pea ON pea.id = rai.pea_id
      WHERE rai.id = dae.registro_id
        AND pea.teacher_id = auth.uid()
    )
  )
  -- Permitir que docentes vejam alertas de PEI de disciplinas que lecionam
  OR (
    dae.tipo = 'PEI'
    AND EXISTS (
      SELECT 1
      FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pd.pei_id = dae.registro_id
        AND ud.user_id = auth.uid()
        AND ud.active = true
    )
  )
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores', 'CLAI')
      AND c.group_id = p.group_id
  );

COMMENT ON VIEW public.deadline_alerts_view IS 'View de alertas de prazo com filtros de permissão - inclui docentes (teacher_id) para PEA, RAI e PEI';