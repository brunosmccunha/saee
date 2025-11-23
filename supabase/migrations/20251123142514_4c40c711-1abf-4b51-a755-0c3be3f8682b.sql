-- Migration: Fix get_user_deadline_alerts() RPC to fetch from deadline_alerts table
-- Instead of non-existent pei_modules/pea_modules/rai_modules tables

-- Drop existing function
DROP FUNCTION IF EXISTS get_user_deadline_alerts();

-- Recreate function with correct implementation
CREATE OR REPLACE FUNCTION get_user_deadline_alerts()
RETURNS TABLE (
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  criado_em timestamptz,
  atualizado_em timestamptz,
  responsavel_id uuid,
  coordenador_id uuid,
  responsavel_nome text,
  coordenador_nome text,
  estudante_nome text,
  estudante_identifier text,
  curso_nome text,
  periodo text,
  turno text,
  disciplina_nome text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid := auth.uid();
  v_is_admin_geral boolean;
  v_user_groups uuid[];
BEGIN
  -- Log para debug
  RAISE NOTICE 'get_user_deadline_alerts: user_id=%', v_user_id;

  -- Verificar se é Admin Geral usando função do sistema
  v_is_admin_geral := is_administracao_geral_admin(v_user_id);
  
  RAISE NOTICE 'get_user_deadline_alerts: is_admin_geral=%', v_is_admin_geral;

  -- Se for Admin Geral, retornar TODOS os alertas sem filtro
  IF v_is_admin_geral THEN
    RAISE NOTICE 'get_user_deadline_alerts: Retornando TODOS os alertas (Admin Geral)';
    
    RETURN QUERY
    SELECT 
      da.id,
      da.tipo::text,
      da.registro_id,
      da.prazo_vencimento,
      da.dias_ate_vencimento,
      da.status::text,
      da.criado_em,
      da.atualizado_em,
      da.responsavel_id,
      da.coordenador_id,
      -- Responsável (Docente da disciplina para PEA/RAI)
      responsavel.name as responsavel_nome,
      -- Coordenador (Criador do PEI)
      coordenador.name as coordenador_nome,
      -- Dados do estudante
      CASE 
        WHEN da.tipo = 'PEI' THEN pei_student.name
        WHEN da.tipo = 'PEA' THEN pea_student.name
        WHEN da.tipo = 'RAI' THEN rai_student.name
        ELSE NULL
      END as estudante_nome,
      CASE 
        WHEN da.tipo = 'PEI' THEN pei_student.identifier
        WHEN da.tipo = 'PEA' THEN pea_student.identifier
        WHEN da.tipo = 'RAI' THEN rai_student.identifier
        ELSE NULL
      END as estudante_identifier,
      -- Dados do curso
      CASE 
        WHEN da.tipo = 'PEI' THEN pei_course.name
        WHEN da.tipo = 'PEA' THEN pea_course.name
        WHEN da.tipo = 'RAI' THEN rai_course.name
        ELSE NULL
      END as curso_nome,
      -- Período
      CASE 
        WHEN da.tipo = 'PEI' THEN COALESCE(pei_period.period_type || ' ' || pei_period.period_number::text, NULL)
        WHEN da.tipo = 'PEA' THEN COALESCE(pea_period.period_type || ' ' || pea_period.period_number::text, NULL)
        WHEN da.tipo = 'RAI' THEN COALESCE(rai_period.period_type || ' ' || rai_period.period_number::text, NULL)
        ELSE NULL
      END as periodo,
      -- Turno
      CASE 
        WHEN da.tipo = 'PEI' THEN NULL
        WHEN da.tipo = 'PEA' THEN pea_disc.turno
        WHEN da.tipo = 'RAI' THEN rai_disc.turno
        ELSE NULL
      END as turno,
      -- Disciplina
      CASE 
        WHEN da.tipo = 'PEI' THEN NULL
        WHEN da.tipo = 'PEA' THEN pea_discipline.name
        WHEN da.tipo = 'RAI' THEN rai_discipline.name
        ELSE NULL
      END as disciplina_nome
    FROM deadline_alerts da
    -- Joins para PEI
    LEFT JOIN peis ON da.tipo = 'PEI' AND da.registro_id = peis.id
    LEFT JOIN paees pei_paee ON peis.paee_id = pei_paee.id
    LEFT JOIN users pei_student ON pei_paee.student_id = pei_student.id
    LEFT JOIN courses pei_course ON peis.course_id = pei_course.id
    LEFT JOIN course_periods pei_period ON peis.course_period_id = pei_period.id
    -- Joins para PEA
    LEFT JOIN peas ON da.tipo = 'PEA' AND da.registro_id = peas.id
    LEFT JOIN pei_disciplines pea_disc ON peas.pei_discipline_id = pea_disc.id
    LEFT JOIN peis pea_pei ON pea_disc.pei_id = pea_pei.id
    LEFT JOIN paees pea_paee ON pea_pei.paee_id = pea_paee.id
    LEFT JOIN users pea_student ON pea_paee.student_id = pea_student.id
    LEFT JOIN disciplines pea_discipline ON pea_disc.discipline_id = pea_discipline.id
    LEFT JOIN courses pea_course ON pea_pei.course_id = pea_course.id
    LEFT JOIN course_periods pea_period ON pea_pei.course_period_id = pea_period.id
    -- Joins para RAI
    LEFT JOIN rais ON da.tipo = 'RAI' AND da.registro_id = rais.id
    LEFT JOIN peas rai_pea ON rais.pea_id = rai_pea.id
    LEFT JOIN pei_disciplines rai_disc ON rai_pea.pei_discipline_id = rai_disc.id
    LEFT JOIN peis rai_pei ON rai_disc.pei_id = rai_pei.id
    LEFT JOIN paees rai_paee ON rai_pei.paee_id = rai_paee.id
    LEFT JOIN users rai_student ON rai_paee.student_id = rai_student.id
    LEFT JOIN disciplines rai_discipline ON rai_disc.discipline_id = rai_discipline.id
    LEFT JOIN courses rai_course ON rai_pei.course_id = rai_course.id
    LEFT JOIN course_periods rai_period ON rai_pei.course_period_id = rai_period.id
    -- Joins para responsável e coordenador
    LEFT JOIN users responsavel ON da.responsavel_id = responsavel.id
    LEFT JOIN users coordenador ON da.coordenador_id = coordenador.id
    WHERE da.status != 'concluido'
    ORDER BY da.dias_ate_vencimento ASC NULLS LAST, da.prazo_vencimento ASC;
  END IF;

  -- Obter grupos do usuário (Admin de Grupo - CLAI ou Administradores)
  SELECT ARRAY_AGG(DISTINCT p.group_id) INTO v_user_groups
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = v_user_id
  AND p.name IN ('Administradores', 'CLAI')
  AND p.group_id IS NOT NULL;

  RAISE NOTICE 'get_user_deadline_alerts: user_groups=%', v_user_groups;

  -- Retornar alertas baseados em hierarquia
  RETURN QUERY
  SELECT 
    da.id,
    da.tipo::text,
    da.registro_id,
    da.prazo_vencimento,
    da.dias_ate_vencimento,
    da.status::text,
    da.criado_em,
    da.atualizado_em,
    da.responsavel_id,
    da.coordenador_id,
    responsavel.name as responsavel_nome,
    coordenador.name as coordenador_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN pei_student.name
      WHEN da.tipo = 'PEA' THEN pea_student.name
      WHEN da.tipo = 'RAI' THEN rai_student.name
      ELSE NULL
    END as estudante_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN pei_student.identifier
      WHEN da.tipo = 'PEA' THEN pea_student.identifier
      WHEN da.tipo = 'RAI' THEN rai_student.identifier
      ELSE NULL
    END as estudante_identifier,
    CASE 
      WHEN da.tipo = 'PEI' THEN pei_course.name
      WHEN da.tipo = 'PEA' THEN pea_course.name
      WHEN da.tipo = 'RAI' THEN rai_course.name
      ELSE NULL
    END as curso_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN COALESCE(pei_period.period_type || ' ' || pei_period.period_number::text, NULL)
      WHEN da.tipo = 'PEA' THEN COALESCE(pea_period.period_type || ' ' || pea_period.period_number::text, NULL)
      WHEN da.tipo = 'RAI' THEN COALESCE(rai_period.period_type || ' ' || rai_period.period_number::text, NULL)
      ELSE NULL
    END as periodo,
    CASE 
      WHEN da.tipo = 'PEI' THEN NULL
      WHEN da.tipo = 'PEA' THEN pea_disc.turno
      WHEN da.tipo = 'RAI' THEN rai_disc.turno
      ELSE NULL
    END as turno,
    CASE 
      WHEN da.tipo = 'PEI' THEN NULL
      WHEN da.tipo = 'PEA' THEN pea_discipline.name
      WHEN da.tipo = 'RAI' THEN rai_discipline.name
      ELSE NULL
    END as disciplina_nome
  FROM deadline_alerts da
  LEFT JOIN peis ON da.tipo = 'PEI' AND da.registro_id = peis.id
  LEFT JOIN paees pei_paee ON peis.paee_id = pei_paee.id
  LEFT JOIN users pei_student ON pei_paee.student_id = pei_student.id
  LEFT JOIN courses pei_course ON peis.course_id = pei_course.id
  LEFT JOIN course_periods pei_period ON peis.course_period_id = pei_period.id
  LEFT JOIN peas ON da.tipo = 'PEA' AND da.registro_id = peas.id
  LEFT JOIN pei_disciplines pea_disc ON peas.pei_discipline_id = pea_disc.id
  LEFT JOIN peis pea_pei ON pea_disc.pei_id = pea_pei.id
  LEFT JOIN paees pea_paee ON pea_pei.paee_id = pea_paee.id
  LEFT JOIN users pea_student ON pea_paee.student_id = pea_student.id
  LEFT JOIN disciplines pea_discipline ON pea_disc.discipline_id = pea_discipline.id
  LEFT JOIN courses pea_course ON pea_pei.course_id = pea_course.id
  LEFT JOIN course_periods pea_period ON pea_pei.course_period_id = pea_period.id
  LEFT JOIN rais ON da.tipo = 'RAI' AND da.registro_id = rais.id
  LEFT JOIN peas rai_pea ON rais.pea_id = rai_pea.id
  LEFT JOIN pei_disciplines rai_disc ON rai_pea.pei_discipline_id = rai_disc.id
  LEFT JOIN peis rai_pei ON rai_disc.pei_id = rai_pei.id
  LEFT JOIN paees rai_paee ON rai_pei.paee_id = rai_paee.id
  LEFT JOIN users rai_student ON rai_paee.student_id = rai_student.id
  LEFT JOIN disciplines rai_discipline ON rai_disc.discipline_id = rai_discipline.id
  LEFT JOIN courses rai_course ON rai_pei.course_id = rai_course.id
  LEFT JOIN course_periods rai_period ON rai_pei.course_period_id = rai_period.id
  LEFT JOIN users responsavel ON da.responsavel_id = responsavel.id
  LEFT JOIN users coordenador ON da.coordenador_id = coordenador.id
  WHERE da.status != 'concluido'
  AND (
    -- Responsável direto (docente da disciplina para PEA/RAI)
    da.responsavel_id = v_user_id
    -- Coordenador/Criador (para PEI)
    OR da.coordenador_id = v_user_id
    -- Admin de grupo pode ver alertas do seu grupo
    OR (
      v_user_groups IS NOT NULL
      AND (
        -- PEI: verificar group_id do curso
        (da.tipo = 'PEI' AND pei_course.group_id = ANY(v_user_groups))
        -- PEA: verificar group_id do curso via pei
        OR (da.tipo = 'PEA' AND pea_course.group_id = ANY(v_user_groups))
        -- RAI: verificar group_id do curso via pei
        OR (da.tipo = 'RAI' AND rai_course.group_id = ANY(v_user_groups))
      )
    )
  )
  ORDER BY da.dias_ate_vencimento ASC NULLS LAST, da.prazo_vencimento ASC;
END;
$$;