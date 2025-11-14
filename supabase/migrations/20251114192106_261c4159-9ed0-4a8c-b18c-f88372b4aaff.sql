-- =============================================
-- CRIAR FUNÇÃO RPC PARA BUSCAR DEADLINE ALERTS
-- =============================================

CREATE OR REPLACE FUNCTION get_user_deadline_alerts()
RETURNS TABLE (
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  status text,
  responsavel_id uuid,
  coordenador_id uuid,
  dias_ate_vencimento integer,
  criado_em timestamptz,
  atualizado_em timestamptz,
  estudante_nome text,
  estudante_identifier text,
  curso_nome text,
  disciplina_nome text,
  responsavel_nome text,
  periodo text,
  turno text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_email text;
BEGIN
  -- Obter email do usuário atual
  v_user_email := (SELECT email FROM auth.users WHERE id = auth.uid());
  
  -- Retornar alertas conforme hierarquia de permissões
  RETURN QUERY
  SELECT DISTINCT
    dav.id,
    dav.tipo,
    dav.registro_id,
    dav.prazo_vencimento,
    dav.status,
    dav.responsavel_id,
    dav.coordenador_id,
    dav.dias_ate_vencimento,
    dav.criado_em,
    dav.atualizado_em,
    dav.estudante_nome,
    dav.estudante_identifier,
    dav.curso_nome,
    dav.disciplina_nome,
    dav.responsavel_nome,
    dav.periodo,
    dav.turno
  FROM deadline_alerts_view dav
  WHERE
    -- Admin geral vê tudo
    is_system_admin(v_user_email)
    OR
    -- Admin de grupo vê alertas do grupo (PEI)
    EXISTS (
      SELECT 1
      FROM deadline_alerts da
      JOIN peis pei ON dav.tipo = 'PEI' AND pei.id = dav.registro_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE da.id = dav.id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )
    OR
    -- Admin de grupo vê alertas do grupo (PEA)
    EXISTS (
      SELECT 1
      FROM deadline_alerts da
      JOIN peas pea ON dav.tipo = 'PEA' AND pea.id = dav.registro_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE da.id = dav.id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )
    OR
    -- Admin de grupo vê alertas do grupo (RAI)
    EXISTS (
      SELECT 1
      FROM deadline_alerts da
      JOIN rais rai ON dav.tipo = 'RAI' AND rai.id = dav.registro_id
      JOIN peas pea ON pea.id = rai.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE da.id = dav.id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )
    OR
    -- Coordenador vê alertas dos seus cursos
    EXISTS (
      SELECT 1
      FROM deadline_alerts da
      JOIN peis pei ON dav.tipo = 'PEI' AND pei.id = dav.registro_id
      JOIN courses c ON c.id = pei.course_id
      WHERE da.id = dav.id
        AND c.coordenador_id = auth.uid()
    )
    OR
    -- Responsável vê seus próprios alertas
    dav.responsavel_id = auth.uid()
    OR
    -- Coordenador atribuído vê alertas vinculados
    dav.coordenador_id = auth.uid()
  ORDER BY dav.dias_ate_vencimento ASC NULLS LAST;
END;
$$;

COMMENT ON FUNCTION get_user_deadline_alerts IS 
'Retorna deadline alerts respeitando hierarquia de permissões: Admin Geral > Admin Grupo > Coordenador > Responsável';
