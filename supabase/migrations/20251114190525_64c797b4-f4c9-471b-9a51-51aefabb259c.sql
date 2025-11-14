-- ========================================
-- CORREÇÃO: Implementar Hierarquia de Permissões em Disciplinas e Demandas
-- ========================================

-- 1. Dropar versão existente com assinatura correta
DROP FUNCTION IF EXISTS public.get_coordinator_disciplines(
  uuid, text, boolean, integer, integer, text, text
);

-- 2. CRIAR get_coordinator_disciplines com hierarquia de permissões
CREATE FUNCTION public.get_coordinator_disciplines(
  p_coordinator_id uuid,
  p_search text DEFAULT NULL,
  p_status text DEFAULT NULL,
  p_page integer DEFAULT 1,
  p_page_size integer DEFAULT 10,
  p_sort_by text DEFAULT 'name',
  p_sort_order text DEFAULT 'asc'
)
RETURNS TABLE(
  id uuid,
  name text,
  description text,
  active boolean,
  created_at timestamp with time zone,
  updated_at timestamp with time zone,
  group_id uuid,
  total_count bigint,
  course_names text,
  teacher_count bigint,
  student_count bigint
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $function$
DECLARE
  v_offset integer;
BEGIN
  v_offset := (p_page - 1) * p_page_size;

  RETURN QUERY
  WITH accessible_disciplines AS (
    SELECT DISTINCT d.id
    FROM disciplines d
    LEFT JOIN course_disciplines cd ON cd.discipline_id = d.id
    LEFT JOIN course_periods cp ON cp.id = cd.course_period_id
    LEFT JOIN courses c ON c.id = cp.course_id
    WHERE 
      -- REGRA 1: Administrador do grupo vê TODAS as disciplinas do grupo
      (d.group_id IN (
        SELECT group_id 
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = p_coordinator_id
          AND p.name IN ('Administrador', 'Administradores')
      ))
      OR
      -- REGRA 2: Coordenador vê disciplinas dos cursos que coordena
      (c.coordenador_id = p_coordinator_id)
      OR
      -- REGRA 3: Professor vê disciplinas que leciona
      (EXISTS (
        SELECT 1 FROM user_disciplines ud
        WHERE ud.user_id = p_coordinator_id
          AND ud.discipline_id = d.id
          AND ud.active = true
      ))
  ),
  filtered_disciplines AS (
    SELECT d.* 
    FROM disciplines d
    WHERE d.id IN (SELECT id FROM accessible_disciplines)
      AND (p_search IS NULL OR f_unaccent(lower(d.name)) ILIKE f_unaccent(lower('%' || p_search || '%')))
      AND (p_status IS NULL OR 
           (p_status = 'active' AND d.active = true) OR 
           (p_status = 'inactive' AND d.active = false))
  ),
  total AS (
    SELECT COUNT(*) as cnt FROM filtered_disciplines
  )
  SELECT 
    d.id,
    d.name,
    d.description,
    d.active,
    d.created_at,
    d.updated_at,
    d.group_id,
    (SELECT cnt FROM total) as total_count,
    COALESCE(
      (SELECT string_agg(DISTINCT c.name, ', ')
       FROM course_disciplines cd
       JOIN course_periods cp ON cp.id = cd.course_period_id
       JOIN courses c ON c.id = cp.course_id
       WHERE cd.discipline_id = d.id),
      ''
    ) as course_names,
    COALESCE(
      (SELECT COUNT(DISTINCT ud.user_id)
       FROM user_disciplines ud
       WHERE ud.discipline_id = d.id AND ud.active = true),
      0
    ) as teacher_count,
    0::bigint as student_count
  FROM filtered_disciplines d
  ORDER BY
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'asc' THEN d.name END ASC,
    CASE WHEN p_sort_by = 'name' AND p_sort_order = 'desc' THEN d.name END DESC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'asc' THEN d.created_at END ASC,
    CASE WHEN p_sort_by = 'created_at' AND p_sort_order = 'desc' THEN d.created_at END DESC
  LIMIT p_page_size
  OFFSET v_offset;
END;
$function$;

-- 3. CORRIGIR deadline_alerts_view para respeitar hierarquia de grupos
DROP VIEW IF EXISTS public.deadline_alerts_view CASCADE;

CREATE VIEW public.deadline_alerts_view
WITH (security_invoker = true)
AS
SELECT 
  dae.id,
  dae.tipo,
  dae.registro_id,
  dae.prazo_vencimento,
  dae.status,
  dae.responsavel_id,
  dae.coordenador_id,
  dae.dias_ate_vencimento,
  dae.criado_em,
  dae.atualizado_em,
  dae.estudante_nome,
  dae.estudante_identifier,
  dae.curso_nome,
  dae.disciplina_nome,
  dae.responsavel_nome,
  dae.periodo,
  dae.turno
FROM deadline_alerts_enriched dae
WHERE
  -- REGRA 1: Admin global vê tudo
  is_system_admin((SELECT email FROM auth.users WHERE id = auth.uid()))
  OR
  -- REGRA 2: Administrador de grupo vê todos os alertas dos cursos do grupo
  EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN peis pei ON pei.course_id IN (
      SELECT id FROM courses WHERE group_id = p.group_id
    )
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores')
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
          SELECT 1 FROM rais r
          JOIN peas pea ON pea.id = r.pea_id
          JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
          WHERE r.id = dae.registro_id AND pd.pei_id = pei.id
        ))
      )
  )
  OR
  -- REGRA 3: Responsável vê seus próprios alertas
  dae.responsavel_id = auth.uid()
  OR
  -- REGRA 4: Coordenador vê alertas dos cursos que coordena
  dae.coordenador_id = auth.uid();

COMMENT ON VIEW public.deadline_alerts_view IS 'View com hierarquia de permissões: Admin global > Admin de grupo > Coordenador > Responsável';
COMMENT ON FUNCTION public.get_coordinator_disciplines IS 'Retorna disciplinas baseado em hierarquia: Admin de grupo vê todas do grupo, Coordenador vê disciplinas dos cursos que coordena, Professor vê disciplinas que leciona';