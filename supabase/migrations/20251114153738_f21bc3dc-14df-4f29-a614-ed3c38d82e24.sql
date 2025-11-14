-- Fase 1: Corrigir função get_peis_with_relations para incluir admin de grupo
-- DROP e RECREATE para mudar assinatura
DROP FUNCTION IF EXISTS public.get_peis_with_relations(uuid);

CREATE OR REPLACE FUNCTION public.get_peis_with_relations(p_paee_id uuid DEFAULT NULL)
RETURNS TABLE (
  id uuid,
  paee_id uuid,
  coordinator_id uuid,
  coordinator_name text,
  coordinator_email text,
  course_id uuid,
  course_name text,
  course_period_id uuid,
  period_number integer,
  period_type text,
  turno text,
  school_semester text,
  school_year integer,
  bond_id uuid,
  student_id uuid,
  student_name text,
  student_identifier text,
  periodicidade_avaliacao text,
  proxima_avaliacao_em date,
  dias_aviso_antecipado integer,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  -- Pegar ID do usuário autenticado
  v_user_id := auth.uid();
  
  -- Verificar se é admin do sistema
  v_is_admin := is_system_admin(get_current_user_email());
  
  RETURN QUERY
  SELECT 
    p.id,
    p.paee_id,
    p.coordinator_id,
    coordinator.name as coordinator_name,
    coordinator.email as coordinator_email,
    p.course_id,
    c.name as course_name,
    p.course_period_id,
    cp.period_number,
    cp.period_type,
    p.turno,
    p.school_semester,
    p.school_year,
    p.bond_id,
    student.id as student_id,
    student.name as student_name,
    student.identifier as student_identifier,
    p.periodicidade_avaliacao,
    p.proxima_avaliacao_em,
    p.dias_aviso_antecipado,
    p.created_at,
    p.updated_at
  FROM peis p
  LEFT JOIN users coordinator ON coordinator.id = p.coordinator_id
  LEFT JOIN courses c ON c.id = p.course_id
  LEFT JOIN course_periods cp ON cp.id = p.course_period_id
  LEFT JOIN paees pa ON pa.id = p.paee_id
  LEFT JOIN users student ON student.id = pa.student_id
  WHERE 
    (p_paee_id IS NULL OR p.paee_id = p_paee_id)
    AND (
      v_is_admin = TRUE  -- System admin
      OR p.coordinator_id = v_user_id  -- Coordenador do PEI
      OR p.course_id IN (
        SELECT id FROM courses WHERE coordenador_id = v_user_id
      )  -- Coordenador do curso
      OR student.id = v_user_id  -- Estudante
      OR student.responsible_id = v_user_id  -- Responsável
      OR EXISTS (  -- ✨ NOVA CONDIÇÃO: Admin de grupo
        SELECT 1 FROM paees paee_check
        WHERE paee_check.id = p.paee_id
          AND user_is_group_admin(v_user_id, paee_check.group_id) = TRUE
      )
    )
  ORDER BY p.created_at DESC;
END;
$$;