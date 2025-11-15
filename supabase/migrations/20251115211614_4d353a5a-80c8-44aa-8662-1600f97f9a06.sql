-- Adicionar perfil CLAI aos autorizados a ver alertas de grupo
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
  d.name AS disciplina_nome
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
LEFT JOIN pei_disciplines pd_first ON pd_first.pei_id = pei.id
LEFT JOIN disciplines d ON d.id = (
  CASE
    WHEN dae.tipo = 'PEA' THEN (
      SELECT pd2.discipline_id FROM peas pea2
      JOIN pei_disciplines pd2 ON pd2.id = pea2.pei_discipline_id
      WHERE pea2.id = dae.registro_id
      LIMIT 1
    )
    WHEN dae.tipo = 'RAI' THEN (
      SELECT pd3.discipline_id FROM rais rai2
      JOIN peas pea3 ON pea3.id = rai2.pea_id
      JOIN pei_disciplines pd3 ON pd3.id = pea3.pei_discipline_id
      WHERE rai2.id = dae.registro_id
      LIMIT 1
    )
    ELSE pd_first.discipline_id
  END
)
WHERE
  -- Admin global vê tudo
  is_system_admin(auth.uid())
  OR
  -- Responsável vê seus próprios alertas
  dae.responsavel_id = auth.uid()
  OR
  -- Coordenador vê alertas dos seus cursos
  dae.coordenador_id = auth.uid()
  OR
  -- Admin de grupo (Administrador/Administradores/CLAI) vê alertas do grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN peis pei ON pei.course_id IN (
      SELECT id FROM courses WHERE group_id = p.group_id
    )
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores', 'CLAI')
      AND (
        (dae.tipo = 'PEI' AND dae.registro_id = pei.id)
        OR
        (dae.tipo = 'PEA' AND EXISTS (
          SELECT 1 FROM peas pea
          JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
          WHERE pea.id = dae.registro_id AND pd.pei_id = pei.id
        ))
        OR
        (dae.tipo = 'RAI' AND EXISTS (
          SELECT 1 FROM rais rai
          JOIN peas pea ON pea.id = rai.pea_id
          JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
          WHERE rai.id = dae.registro_id AND pd.pei_id = pei.id
        ))
      )
  );

COMMENT ON VIEW public.deadline_alerts_view IS 'View com hierarquia de permissões: Admin global > Admin de grupo (incluindo CLAI) > Coordenador > Responsável';