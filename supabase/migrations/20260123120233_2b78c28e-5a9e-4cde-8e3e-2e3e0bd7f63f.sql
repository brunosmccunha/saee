-- Corrigir função get_user_deadline_alerts com aliases únicos e cálculo em tempo real
DROP FUNCTION IF EXISTS get_user_deadline_alerts();

CREATE OR REPLACE FUNCTION get_user_deadline_alerts()
RETURNS TABLE(
  id uuid,
  tipo text,
  registro_id uuid,
  prazo_vencimento date,
  dias_ate_vencimento integer,
  status text,
  criado_em timestamptz,
  atualizado_em timestamptz,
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

  v_is_admin_geral := is_administracao_geral_member();

  -- Admin Geral vê TUDO
  IF v_is_admin_geral THEN
    RETURN QUERY
    SELECT 
      da.id,
      da.tipo,
      da.registro_id,
      da.prazo_vencimento,
      (da.prazo_vencimento - CURRENT_DATE)::integer as dias_ate_vencimento,
      da.status,
      da.criado_em,
      da.atualizado_em,
      da.responsavel_id,
      resp.name as responsavel_nome,
      resp.email as responsavel_email,
      da.coordenador_id,
      coord.name as coordenador_nome,
      coord.email as coordenador_email,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT pa_pei.student_id FROM peis pei_sub JOIN paees pa_pei ON pa_pei.id = pei_sub.paee_id WHERE pei_sub.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT pa_pea.student_id FROM peas pea_sub JOIN pei_disciplines pd_pea ON pd_pea.id = pea_sub.pei_discipline_id JOIN peis pei_pea ON pei_pea.id = pd_pea.pei_id JOIN paees pa_pea ON pa_pea.id = pei_pea.paee_id WHERE pea_sub.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT pa_rai.student_id FROM rais rai_sub JOIN peas pea_rai ON pea_rai.id = rai_sub.pea_id JOIN pei_disciplines pd_rai ON pd_rai.id = pea_rai.pei_discipline_id JOIN peis pei_rai ON pei_rai.id = pd_rai.pei_id JOIN paees pa_rai ON pa_rai.id = pei_rai.paee_id WHERE rai_sub.id = da.registro_id)
      END as estudante_id,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT u_pei.name FROM peis pei_sub2 JOIN paees pa_pei2 ON pa_pei2.id = pei_sub2.paee_id JOIN users u_pei ON u_pei.id = pa_pei2.student_id WHERE pei_sub2.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT u_pea.name FROM peas pea_sub2 JOIN pei_disciplines pd_pea2 ON pd_pea2.id = pea_sub2.pei_discipline_id JOIN peis pei_pea2 ON pei_pea2.id = pd_pea2.pei_id JOIN paees pa_pea2 ON pa_pea2.id = pei_pea2.paee_id JOIN users u_pea ON u_pea.id = pa_pea2.student_id WHERE pea_sub2.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT u_rai.name FROM rais rai_sub2 JOIN peas pea_rai2 ON pea_rai2.id = rai_sub2.pea_id JOIN pei_disciplines pd_rai2 ON pd_rai2.id = pea_rai2.pei_discipline_id JOIN peis pei_rai2 ON pei_rai2.id = pd_rai2.pei_id JOIN paees pa_rai2 ON pa_rai2.id = pei_rai2.paee_id JOIN users u_rai ON u_rai.id = pa_rai2.student_id WHERE rai_sub2.id = da.registro_id)
      END as estudante_nome,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT u_pei3.identifier FROM peis pei_sub3 JOIN paees pa_pei3 ON pa_pei3.id = pei_sub3.paee_id JOIN users u_pei3 ON u_pei3.id = pa_pei3.student_id WHERE pei_sub3.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT u_pea3.identifier FROM peas pea_sub3 JOIN pei_disciplines pd_pea3 ON pd_pea3.id = pea_sub3.pei_discipline_id JOIN peis pei_pea3 ON pei_pea3.id = pd_pea3.pei_id JOIN paees pa_pea3 ON pa_pea3.id = pei_pea3.paee_id JOIN users u_pea3 ON u_pea3.id = pa_pea3.student_id WHERE pea_sub3.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT u_rai3.identifier FROM rais rai_sub3 JOIN peas pea_rai3 ON pea_rai3.id = rai_sub3.pea_id JOIN pei_disciplines pd_rai3 ON pd_rai3.id = pea_rai3.pei_discipline_id JOIN peis pei_rai3 ON pei_rai3.id = pd_rai3.pei_id JOIN paees pa_rai3 ON pa_rai3.id = pei_rai3.paee_id JOIN users u_rai3 ON u_rai3.id = pa_rai3.student_id WHERE rai_sub3.id = da.registro_id)
      END as estudante_identifier,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT pei_c.course_id FROM peis pei_c WHERE pei_c.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT pei_c2.course_id FROM peas pea_c JOIN pei_disciplines pd_c ON pd_c.id = pea_c.pei_discipline_id JOIN peis pei_c2 ON pei_c2.id = pd_c.pei_id WHERE pea_c.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT pei_c3.course_id FROM rais rai_c JOIN peas pea_c2 ON pea_c2.id = rai_c.pea_id JOIN pei_disciplines pd_c2 ON pd_c2.id = pea_c2.pei_discipline_id JOIN peis pei_c3 ON pei_c3.id = pd_c2.pei_id WHERE rai_c.id = da.registro_id)
      END as curso_id,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT c_pei.name FROM peis pei_cn JOIN courses c_pei ON c_pei.id = pei_cn.course_id WHERE pei_cn.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT c_pea.name FROM peas pea_cn JOIN pei_disciplines pd_cn ON pd_cn.id = pea_cn.pei_discipline_id JOIN peis pei_cn2 ON pei_cn2.id = pd_cn.pei_id JOIN courses c_pea ON c_pea.id = pei_cn2.course_id WHERE pea_cn.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT c_rai.name FROM rais rai_cn JOIN peas pea_cn2 ON pea_cn2.id = rai_cn.pea_id JOIN pei_disciplines pd_cn2 ON pd_cn2.id = pea_cn2.pei_discipline_id JOIN peis pei_cn3 ON pei_cn3.id = pd_cn2.pei_id JOIN courses c_rai ON c_rai.id = pei_cn3.course_id WHERE rai_cn.id = da.registro_id)
      END as curso_nome,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT cp_pei.period_number FROM peis pei_p JOIN course_periods cp_pei ON cp_pei.id = pei_p.course_period_id WHERE pei_p.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT cp_pea.period_number FROM peas pea_p JOIN pei_disciplines pd_p ON pd_p.id = pea_p.pei_discipline_id JOIN peis pei_p2 ON pei_p2.id = pd_p.pei_id JOIN course_periods cp_pea ON cp_pea.id = pei_p2.course_period_id WHERE pea_p.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT cp_rai.period_number FROM rais rai_p JOIN peas pea_p2 ON pea_p2.id = rai_p.pea_id JOIN pei_disciplines pd_p2 ON pd_p2.id = pea_p2.pei_discipline_id JOIN peis pei_p3 ON pei_p3.id = pd_p2.pei_id JOIN course_periods cp_rai ON cp_rai.id = pei_p3.course_period_id WHERE rai_p.id = da.registro_id)
      END as periodo,
      CASE 
        WHEN da.tipo = 'PEI' THEN (SELECT pei_t.turno FROM peis pei_t WHERE pei_t.id = da.registro_id)
        WHEN da.tipo = 'PEA' THEN (SELECT pei_t2.turno FROM peas pea_t JOIN pei_disciplines pd_t ON pd_t.id = pea_t.pei_discipline_id JOIN peis pei_t2 ON pei_t2.id = pd_t.pei_id WHERE pea_t.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT pei_t3.turno FROM rais rai_t JOIN peas pea_t2 ON pea_t2.id = rai_t.pea_id JOIN pei_disciplines pd_t2 ON pd_t2.id = pea_t2.pei_discipline_id JOIN peis pei_t3 ON pei_t3.id = pd_t2.pei_id WHERE rai_t.id = da.registro_id)
      END as turno,
      CASE 
        WHEN da.tipo = 'PEA' THEN (SELECT pd_d.discipline_id FROM peas pea_d JOIN pei_disciplines pd_d ON pd_d.id = pea_d.pei_discipline_id WHERE pea_d.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT pd_d2.discipline_id FROM rais rai_d JOIN peas pea_d2 ON pea_d2.id = rai_d.pea_id JOIN pei_disciplines pd_d2 ON pd_d2.id = pea_d2.pei_discipline_id WHERE rai_d.id = da.registro_id)
        ELSE NULL
      END as disciplina_id,
      CASE 
        WHEN da.tipo = 'PEA' THEN (SELECT d_pea.name FROM peas pea_dn JOIN pei_disciplines pd_dn ON pd_dn.id = pea_dn.pei_discipline_id JOIN disciplines d_pea ON d_pea.id = pd_dn.discipline_id WHERE pea_dn.id = da.registro_id)
        WHEN da.tipo = 'RAI' THEN (SELECT d_rai.name FROM rais rai_dn JOIN peas pea_dn2 ON pea_dn2.id = rai_dn.pea_id JOIN pei_disciplines pd_dn2 ON pd_dn2.id = pea_dn2.pei_discipline_id JOIN disciplines d_rai ON d_rai.id = pd_dn2.discipline_id WHERE rai_dn.id = da.registro_id)
        ELSE NULL
      END as disciplina_nome
    FROM deadline_alerts da
    LEFT JOIN users resp ON resp.id = da.responsavel_id
    LEFT JOIN users coord ON coord.id = da.coordenador_id
    WHERE da.status = 'pendente'
    ORDER BY (da.prazo_vencimento - CURRENT_DATE) ASC;
    RETURN;
  END IF;

  -- Coordenadores veem alertas dos cursos que coordenam
  RETURN QUERY
  SELECT 
    da.id,
    da.tipo,
    da.registro_id,
    da.prazo_vencimento,
    (da.prazo_vencimento - CURRENT_DATE)::integer as dias_ate_vencimento,
    da.status,
    da.criado_em,
    da.atualizado_em,
    da.responsavel_id,
    resp.name as responsavel_nome,
    resp.email as responsavel_email,
    da.coordenador_id,
    coord.name as coordenador_nome,
    coord.email as coordenador_email,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT pa_pei.student_id FROM peis pei_sub JOIN paees pa_pei ON pa_pei.id = pei_sub.paee_id WHERE pei_sub.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT pa_pea.student_id FROM peas pea_sub JOIN pei_disciplines pd_pea ON pd_pea.id = pea_sub.pei_discipline_id JOIN peis pei_pea ON pei_pea.id = pd_pea.pei_id JOIN paees pa_pea ON pa_pea.id = pei_pea.paee_id WHERE pea_sub.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pa_rai.student_id FROM rais rai_sub JOIN peas pea_rai ON pea_rai.id = rai_sub.pea_id JOIN pei_disciplines pd_rai ON pd_rai.id = pea_rai.pei_discipline_id JOIN peis pei_rai ON pei_rai.id = pd_rai.pei_id JOIN paees pa_rai ON pa_rai.id = pei_rai.paee_id WHERE rai_sub.id = da.registro_id)
    END as estudante_id,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u_pei.name FROM peis pei_sub2 JOIN paees pa_pei2 ON pa_pei2.id = pei_sub2.paee_id JOIN users u_pei ON u_pei.id = pa_pei2.student_id WHERE pei_sub2.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u_pea.name FROM peas pea_sub2 JOIN pei_disciplines pd_pea2 ON pd_pea2.id = pea_sub2.pei_discipline_id JOIN peis pei_pea2 ON pei_pea2.id = pd_pea2.pei_id JOIN paees pa_pea2 ON pa_pea2.id = pei_pea2.paee_id JOIN users u_pea ON u_pea.id = pa_pea2.student_id WHERE pea_sub2.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u_rai.name FROM rais rai_sub2 JOIN peas pea_rai2 ON pea_rai2.id = rai_sub2.pea_id JOIN pei_disciplines pd_rai2 ON pd_rai2.id = pea_rai2.pei_discipline_id JOIN peis pei_rai2 ON pei_rai2.id = pd_rai2.pei_id JOIN paees pa_rai2 ON pa_rai2.id = pei_rai2.paee_id JOIN users u_rai ON u_rai.id = pa_rai2.student_id WHERE rai_sub2.id = da.registro_id)
    END as estudante_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT u_pei3.identifier FROM peis pei_sub3 JOIN paees pa_pei3 ON pa_pei3.id = pei_sub3.paee_id JOIN users u_pei3 ON u_pei3.id = pa_pei3.student_id WHERE pei_sub3.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT u_pea3.identifier FROM peas pea_sub3 JOIN pei_disciplines pd_pea3 ON pd_pea3.id = pea_sub3.pei_discipline_id JOIN peis pei_pea3 ON pei_pea3.id = pd_pea3.pei_id JOIN paees pa_pea3 ON pa_pea3.id = pei_pea3.paee_id JOIN users u_pea3 ON u_pea3.id = pa_pea3.student_id WHERE pea_sub3.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT u_rai3.identifier FROM rais rai_sub3 JOIN peas pea_rai3 ON pea_rai3.id = rai_sub3.pea_id JOIN pei_disciplines pd_rai3 ON pd_rai3.id = pea_rai3.pei_discipline_id JOIN peis pei_rai3 ON pei_rai3.id = pd_rai3.pei_id JOIN paees pa_rai3 ON pa_rai3.id = pei_rai3.paee_id JOIN users u_rai3 ON u_rai3.id = pa_rai3.student_id WHERE rai_sub3.id = da.registro_id)
    END as estudante_identifier,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT pei_c.course_id FROM peis pei_c WHERE pei_c.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT pei_c2.course_id FROM peas pea_c JOIN pei_disciplines pd_c ON pd_c.id = pea_c.pei_discipline_id JOIN peis pei_c2 ON pei_c2.id = pd_c.pei_id WHERE pea_c.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pei_c3.course_id FROM rais rai_c JOIN peas pea_c2 ON pea_c2.id = rai_c.pea_id JOIN pei_disciplines pd_c2 ON pd_c2.id = pea_c2.pei_discipline_id JOIN peis pei_c3 ON pei_c3.id = pd_c2.pei_id WHERE rai_c.id = da.registro_id)
    END as curso_id,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT c_pei.name FROM peis pei_cn JOIN courses c_pei ON c_pei.id = pei_cn.course_id WHERE pei_cn.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT c_pea.name FROM peas pea_cn JOIN pei_disciplines pd_cn ON pd_cn.id = pea_cn.pei_discipline_id JOIN peis pei_cn2 ON pei_cn2.id = pd_cn.pei_id JOIN courses c_pea ON c_pea.id = pei_cn2.course_id WHERE pea_cn.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT c_rai.name FROM rais rai_cn JOIN peas pea_cn2 ON pea_cn2.id = rai_cn.pea_id JOIN pei_disciplines pd_cn2 ON pd_cn2.id = pea_cn2.pei_discipline_id JOIN peis pei_cn3 ON pei_cn3.id = pd_cn2.pei_id JOIN courses c_rai ON c_rai.id = pei_cn3.course_id WHERE rai_cn.id = da.registro_id)
    END as curso_nome,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT cp_pei.period_number FROM peis pei_p JOIN course_periods cp_pei ON cp_pei.id = pei_p.course_period_id WHERE pei_p.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT cp_pea.period_number FROM peas pea_p JOIN pei_disciplines pd_p ON pd_p.id = pea_p.pei_discipline_id JOIN peis pei_p2 ON pei_p2.id = pd_p.pei_id JOIN course_periods cp_pea ON cp_pea.id = pei_p2.course_period_id WHERE pea_p.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT cp_rai.period_number FROM rais rai_p JOIN peas pea_p2 ON pea_p2.id = rai_p.pea_id JOIN pei_disciplines pd_p2 ON pd_p2.id = pea_p2.pei_discipline_id JOIN peis pei_p3 ON pei_p3.id = pd_p2.pei_id JOIN course_periods cp_rai ON cp_rai.id = pei_p3.course_period_id WHERE rai_p.id = da.registro_id)
    END as periodo,
    CASE 
      WHEN da.tipo = 'PEI' THEN (SELECT pei_t.turno FROM peis pei_t WHERE pei_t.id = da.registro_id)
      WHEN da.tipo = 'PEA' THEN (SELECT pei_t2.turno FROM peas pea_t JOIN pei_disciplines pd_t ON pd_t.id = pea_t.pei_discipline_id JOIN peis pei_t2 ON pei_t2.id = pd_t.pei_id WHERE pea_t.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pei_t3.turno FROM rais rai_t JOIN peas pea_t2 ON pea_t2.id = rai_t.pea_id JOIN pei_disciplines pd_t2 ON pd_t2.id = pea_t2.pei_discipline_id JOIN peis pei_t3 ON pei_t3.id = pd_t2.pei_id WHERE rai_t.id = da.registro_id)
    END as turno,
    CASE 
      WHEN da.tipo = 'PEA' THEN (SELECT pd_d.discipline_id FROM peas pea_d JOIN pei_disciplines pd_d ON pd_d.id = pea_d.pei_discipline_id WHERE pea_d.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT pd_d2.discipline_id FROM rais rai_d JOIN peas pea_d2 ON pea_d2.id = rai_d.pea_id JOIN pei_disciplines pd_d2 ON pd_d2.id = pea_d2.pei_discipline_id WHERE rai_d.id = da.registro_id)
      ELSE NULL
    END as disciplina_id,
    CASE 
      WHEN da.tipo = 'PEA' THEN (SELECT d_pea.name FROM peas pea_dn JOIN pei_disciplines pd_dn ON pd_dn.id = pea_dn.pei_discipline_id JOIN disciplines d_pea ON d_pea.id = pd_dn.discipline_id WHERE pea_dn.id = da.registro_id)
      WHEN da.tipo = 'RAI' THEN (SELECT d_rai.name FROM rais rai_dn JOIN peas pea_dn2 ON pea_dn2.id = rai_dn.pea_id JOIN pei_disciplines pd_dn2 ON pd_dn2.id = pea_dn2.pei_discipline_id JOIN disciplines d_rai ON d_rai.id = pd_dn2.discipline_id WHERE rai_dn.id = da.registro_id)
      ELSE NULL
    END as disciplina_nome
  FROM deadline_alerts da
  LEFT JOIN users resp ON resp.id = da.responsavel_id
  LEFT JOIN users coord ON coord.id = da.coordenador_id
  WHERE da.status = 'pendente'
    AND (
      da.coordenador_id = v_user_id
      OR da.responsavel_id = v_user_id
    )
  ORDER BY (da.prazo_vencimento - CURRENT_DATE) ASC;
END;
$$;