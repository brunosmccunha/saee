-- =============================================
-- CORREÇÃO: get_coordinator_disciplines
-- Resolver erro: SELECT DISTINCT + ORDER BY
-- =============================================

CREATE OR REPLACE FUNCTION get_coordinator_disciplines(
  p_coordinator_id uuid,
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 25,
  p_sort_by text DEFAULT 'name',
  p_sort_order text DEFAULT 'asc'
)
RETURNS TABLE (
  id uuid,
  name text,
  description text,
  group_id uuid,
  active boolean,
  created_at timestamptz,
  updated_at timestamptz,
  total_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_offset integer;
  v_total bigint;
BEGIN
  v_offset := (p_page - 1) * p_page_size;
  
  -- Total count
  SELECT COUNT(DISTINCT d.id) INTO v_total
  FROM disciplines d
  INNER JOIN course_disciplines cd ON cd.discipline_id = d.id
  INNER JOIN course_periods cp ON cp.id = cd.course_period_id
  INNER JOIN courses c ON c.id = cp.course_id
  WHERE c.coordenador_id = p_coordinator_id
    AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
    AND (
      p_status IS NULL 
      OR (p_status = 'active' AND d.active = true)
      OR (p_status = 'inactive' AND d.active = false)
    );
  
  -- ✅ CORREÇÃO: Usar subquery para evitar conflito DISTINCT + ORDER BY
  RETURN QUERY
  SELECT 
    sub.id,
    sub.name,
    sub.description,
    sub.group_id,
    sub.active,
    sub.created_at,
    sub.updated_at,
    v_total as total_count
  FROM (
    SELECT DISTINCT
      d.id,
      d.name,
      d.description,
      d.group_id,
      d.active,
      d.created_at,
      d.updated_at
    FROM disciplines d
    INNER JOIN course_disciplines cd ON cd.discipline_id = d.id
    INNER JOIN course_periods cp ON cp.id = cd.course_period_id
    INNER JOIN courses c ON c.id = cp.course_id
    WHERE c.coordenador_id = p_coordinator_id
      AND (p_search IS NULL OR d.name ILIKE '%' || p_search || '%')
      AND (
        p_status IS NULL 
        OR (p_status = 'active' AND d.active = true)
        OR (p_status = 'inactive' AND d.active = false)
      )
  ) sub
  ORDER BY 
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN sub.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN sub.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN sub.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN sub.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$$;

COMMENT ON FUNCTION get_coordinator_disciplines IS 
'Retorna disciplinas vinculadas aos cursos do coordenador com paginação e ordenação';

-- =============================================
-- CORREÇÃO: get_user_deadline_alerts
-- Resolver erro: column reference "id" is ambiguous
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
  -- ✅ CORREÇÃO: Especificar auth.users.id explicitamente
  v_user_email := (SELECT email FROM auth.users WHERE auth.users.id = auth.uid());
  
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