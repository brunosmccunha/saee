-- ========================================
-- CORREÇÃO: get_user_deadline_alerts - Fix turno column reference
-- Data: 2025-11-23
-- ========================================

DROP FUNCTION IF EXISTS public.get_user_deadline_alerts();

CREATE OR REPLACE FUNCTION public.get_user_deadline_alerts()
RETURNS TABLE (
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  criado_em timestamp with time zone,
  atualizado_em timestamp with time zone,
  responsavel_id uuid,
  responsavel_nome text,
  responsavel_email text,
  coordenador_id uuid,
  coordenador_nome text,
  coordenador_email text,
  estudante_id uuid,
  estudante_nome text,
  estudante_identifier text,
  curso_id uuid,
  curso_nome text,
  periodo integer,
  turno text,
  disciplina_id uuid,
  disciplina_nome text
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin_geral boolean;
BEGIN
  v_user_id := auth.uid();
  
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;

  -- ✅ Verificar se é Admin Geral
  v_is_admin_geral := is_administracao_geral_member();

  -- ✅ BLOCO 1: Admin Geral vê TUDO
  IF v_is_admin_geral THEN
    RETURN QUERY
    SELECT 
      da.id,
      da.tipo,
      da.registro_id,
      da.prazo_vencimento,
      da.dias_ate_vencimento,
      da.status,
      da.criado_em,
      da.atualizado_em,
      
      -- Responsável (docente)
      da.responsavel_id,
      resp.name as responsavel_nome,
      resp.email as responsavel_email,
      
      -- Coordenador
      da.coordenador_id,
      coord.name as coordenador_nome,
      coord.email as coordenador_email,
      
      -- Estudante
      CASE 
        WHEN da.tipo = 'PEI' THEN paee_pei.student_id
        WHEN da.tipo = 'PEA' THEN paee_pea.student_id
        WHEN da.tipo = 'RAI' THEN paee_rai.student_id
        ELSE NULL
      END as estudante_id,
      
      CASE 
        WHEN da.tipo = 'PEI' THEN student_pei.name
        WHEN da.tipo = 'PEA' THEN student_pea.name
        WHEN da.tipo = 'RAI' THEN student_rai.name
        ELSE NULL
      END as estudante_nome,
      
      CASE 
        WHEN da.tipo = 'PEI' THEN student_pei.identifier
        WHEN da.tipo = 'PEA' THEN student_pea.identifier
        WHEN da.tipo = 'RAI' THEN student_rai.identifier
        ELSE NULL
      END as estudante_identifier,
      
      -- Curso
      CASE 
        WHEN da.tipo = 'PEI' THEN peis.course_id
        WHEN da.tipo = 'PEA' THEN pea_pei.course_id
        WHEN da.tipo = 'RAI' THEN rai_pei.course_id
        ELSE NULL
      END as curso_id,
      
      CASE 
        WHEN da.tipo = 'PEI' THEN course_pei.name
        WHEN da.tipo = 'PEA' THEN course_pea.name
        WHEN da.tipo = 'RAI' THEN course_rai.name
        ELSE NULL
      END as curso_nome,
      
      -- Período
      CASE 
        WHEN da.tipo = 'PEI' THEN peis.school_year
        WHEN da.tipo = 'PEA' THEN pea_pei.school_year
        WHEN da.tipo = 'RAI' THEN rai_pei.school_year
        ELSE NULL
      END as periodo,
      
      -- ✅ CORRIGIDO: Turno agora vem de peis
      CASE 
        WHEN da.tipo = 'PEI' THEN peis.turno
        WHEN da.tipo = 'PEA' THEN pea_pei.turno
        WHEN da.tipo = 'RAI' THEN rai_pei.turno
        ELSE NULL
      END as turno,
      
      -- Disciplina
      CASE 
        WHEN da.tipo = 'PEA' THEN pea_disc.discipline_id
        WHEN da.tipo = 'RAI' THEN rai_disc.discipline_id
        ELSE NULL
      END as disciplina_id,
      
      CASE 
        WHEN da.tipo = 'PEA' THEN disc_pea.name
        WHEN da.tipo = 'RAI' THEN disc_rai.name
        ELSE NULL
      END as disciplina_nome
      
    FROM deadline_alerts da
    
    -- Joins para responsável e coordenador
    LEFT JOIN users resp ON da.responsavel_id = resp.id
    LEFT JOIN users coord ON da.coordenador_id = coord.id
    
    -- Joins para PEI
    LEFT JOIN peis ON da.tipo = 'PEI' AND da.registro_id = peis.id
    LEFT JOIN paees paee_pei ON peis.paee_id = paee_pei.id
    LEFT JOIN users student_pei ON paee_pei.student_id = student_pei.id
    LEFT JOIN courses course_pei ON peis.course_id = course_pei.id
    
    -- Joins para PEA
    LEFT JOIN peas ON da.tipo = 'PEA' AND da.registro_id = peas.id
    LEFT JOIN pei_disciplines pea_disc ON peas.pei_discipline_id = pea_disc.id
    LEFT JOIN disciplines disc_pea ON pea_disc.discipline_id = disc_pea.id
    LEFT JOIN peis pea_pei ON pea_disc.pei_id = pea_pei.id
    LEFT JOIN paees paee_pea ON pea_pei.paee_id = paee_pea.id
    LEFT JOIN users student_pea ON paee_pea.student_id = student_pea.id
    LEFT JOIN courses course_pea ON pea_pei.course_id = course_pea.id
    
    -- Joins para RAI
    LEFT JOIN rais ON da.tipo = 'RAI' AND da.registro_id = rais.id
    LEFT JOIN peas rai_pea ON rais.pea_id = rai_pea.id
    LEFT JOIN pei_disciplines rai_disc ON rai_pea.pei_discipline_id = rai_disc.id
    LEFT JOIN disciplines disc_rai ON rai_disc.discipline_id = disc_rai.id
    LEFT JOIN peis rai_pei ON rai_disc.pei_id = rai_pei.id
    LEFT JOIN paees paee_rai ON rai_pei.paee_id = paee_rai.id
    LEFT JOIN users student_rai ON paee_rai.student_id = student_rai.id
    LEFT JOIN courses course_rai ON rai_pei.course_id = course_rai.id
    
    ORDER BY da.prazo_vencimento ASC, da.criado_em DESC;
    
  -- ✅ BLOCO 2: Filtros hierárquicos normais
  ELSE
    RETURN QUERY
    SELECT 
      da.id,
      da.tipo,
      da.registro_id,
      da.prazo_vencimento,
      da.dias_ate_vencimento,
      da.status,
      da.criado_em,
      da.atualizado_em,
      
      -- Responsável (docente)
      da.responsavel_id,
      resp.name as responsavel_nome,
      resp.email as responsavel_email,
      
      -- Coordenador
      da.coordenador_id,
      coord.name as coordenador_nome,
      coord.email as coordenador_email,
      
      -- Estudante
      CASE 
        WHEN da.tipo = 'PEI' THEN paee_pei.student_id
        WHEN da.tipo = 'PEA' THEN paee_pea.student_id
        WHEN da.tipo = 'RAI' THEN paee_rai.student_id
        ELSE NULL
      END as estudante_id,
      
      CASE 
        WHEN da.tipo = 'PEI' THEN student_pei.name
        WHEN da.tipo = 'PEA' THEN student_pea.name
        WHEN da.tipo = 'RAI' THEN student_rai.name
        ELSE NULL
      END as estudante_nome,
      
      CASE 
        WHEN da.tipo = 'PEI' THEN student_pei.identifier
        WHEN da.tipo = 'PEA' THEN student_pea.identifier
        WHEN da.tipo = 'RAI' THEN student_rai.identifier
        ELSE NULL
      END as estudante_identifier,
      
      -- Curso
      CASE 
        WHEN da.tipo = 'PEI' THEN peis.course_id
        WHEN da.tipo = 'PEA' THEN pea_pei.course_id
        WHEN da.tipo = 'RAI' THEN rai_pei.course_id
        ELSE NULL
      END as curso_id,
      
      CASE 
        WHEN da.tipo = 'PEI' THEN course_pei.name
        WHEN da.tipo = 'PEA' THEN course_pea.name
        WHEN da.tipo = 'RAI' THEN course_rai.name
        ELSE NULL
      END as curso_nome,
      
      -- Período
      CASE 
        WHEN da.tipo = 'PEI' THEN peis.school_year
        WHEN da.tipo = 'PEA' THEN pea_pei.school_year
        WHEN da.tipo = 'RAI' THEN rai_pei.school_year
        ELSE NULL
      END as periodo,
      
      -- ✅ CORRIGIDO: Turno agora vem de peis
      CASE 
        WHEN da.tipo = 'PEI' THEN peis.turno
        WHEN da.tipo = 'PEA' THEN pea_pei.turno
        WHEN da.tipo = 'RAI' THEN rai_pei.turno
        ELSE NULL
      END as turno,
      
      -- Disciplina
      CASE 
        WHEN da.tipo = 'PEA' THEN pea_disc.discipline_id
        WHEN da.tipo = 'RAI' THEN rai_disc.discipline_id
        ELSE NULL
      END as disciplina_id,
      
      CASE 
        WHEN da.tipo = 'PEA' THEN disc_pea.name
        WHEN da.tipo = 'RAI' THEN disc_rai.name
        ELSE NULL
      END as disciplina_nome
      
    FROM deadline_alerts da
    
    -- Joins para responsável e coordenador
    LEFT JOIN users resp ON da.responsavel_id = resp.id
    LEFT JOIN users coord ON da.coordenador_id = coord.id
    
    -- Joins para PEI
    LEFT JOIN peis ON da.tipo = 'PEI' AND da.registro_id = peis.id
    LEFT JOIN paees paee_pei ON peis.paee_id = paee_pei.id
    LEFT JOIN users student_pei ON paee_pei.student_id = student_pei.id
    LEFT JOIN courses course_pei ON peis.course_id = course_pei.id
    
    -- Joins para PEA
    LEFT JOIN peas ON da.tipo = 'PEA' AND da.registro_id = peas.id
    LEFT JOIN pei_disciplines pea_disc ON peas.pei_discipline_id = pea_disc.id
    LEFT JOIN disciplines disc_pea ON pea_disc.discipline_id = disc_pea.id
    LEFT JOIN peis pea_pei ON pea_disc.pei_id = pea_pei.id
    LEFT JOIN paees paee_pea ON pea_pei.paee_id = paee_pea.id
    LEFT JOIN users student_pea ON paee_pea.student_id = student_pea.id
    LEFT JOIN courses course_pea ON pea_pei.course_id = course_pea.id
    
    -- Joins para RAI
    LEFT JOIN rais ON da.tipo = 'RAI' AND da.registro_id = rais.id
    LEFT JOIN peas rai_pea ON rais.pea_id = rai_pea.id
    LEFT JOIN pei_disciplines rai_disc ON rai_pea.pei_discipline_id = rai_disc.id
    LEFT JOIN disciplines disc_rai ON rai_disc.discipline_id = disc_rai.id
    LEFT JOIN peis rai_pei ON rai_disc.pei_id = rai_pei.id
    LEFT JOIN paees paee_rai ON rai_pei.paee_id = paee_rai.id
    LEFT JOIN users student_rai ON paee_rai.student_id = student_rai.id
    LEFT JOIN courses course_rai ON rai_pei.course_id = course_rai.id
    
    WHERE 
      -- Filtro hierárquico: responsável direto OU coordenador OU admin do grupo
      da.responsavel_id = v_user_id
      OR da.coordenador_id = v_user_id
      OR EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON up.profile_id = p.id
        WHERE up.user_id = v_user_id
          AND p.name IN ('Administradores', 'CLAI')
          AND (
            (da.tipo = 'PEI' AND p.group_id = paee_pei.group_id)
            OR (da.tipo = 'PEA' AND p.group_id = paee_pea.group_id)
            OR (da.tipo = 'RAI' AND p.group_id = paee_rai.group_id)
          )
      )
    
    ORDER BY da.prazo_vencimento ASC, da.criado_em DESC;
  END IF;
END;
$$;