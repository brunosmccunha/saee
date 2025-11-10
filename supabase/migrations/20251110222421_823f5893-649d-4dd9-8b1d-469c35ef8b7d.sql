-- Corrigir ambiguidade de coluna student_id na função get_rai_for_export
-- Primeiro, dropar a função existente
DROP FUNCTION IF EXISTS public.get_rai_for_export(uuid);

-- Recriar a função com a correção
CREATE OR REPLACE FUNCTION public.get_rai_for_export(p_rai_id uuid)
 RETURNS TABLE(
   rai_id uuid,
   pea_id uuid,
   rai_status text,
   prazo_conclusao date,
   rai_created_at timestamp with time zone,
   pea_id_full uuid,
   teacher_id uuid,
   pei_discipline_id uuid,
   discipline_id uuid,
   discipline_name text,
   pei_id uuid,
   school_year integer,
   school_semester text,
   turno text,
   course_id uuid,
   course_period_id uuid,
   paee_id uuid,
   course_name text,
   period_number integer,
   period_type text,
   student_id uuid,
   student_name text,
   student_identifier text,
   teacher_name text,
   teacher_email text
 )
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO 'public'
AS $function$
DECLARE
  v_user_id UUID;
  v_user_email TEXT;
  v_is_admin BOOLEAN;
  v_teacher_id UUID;
BEGIN
  v_user_email := (auth.jwt() ->> 'email'::text);
  SELECT id INTO v_user_id FROM users WHERE email = v_user_email LIMIT 1;
  v_is_admin := is_system_admin(v_user_email);
  
  -- Buscar professor do RAI
  SELECT pea.teacher_id INTO v_teacher_id
  FROM rais r
  JOIN peas pea ON pea.id = r.pea_id
  WHERE r.id = p_rai_id;
  
  -- Verificar permissão
  IF v_is_admin 
     OR v_user_id = v_teacher_id 
     OR user_is_rai_teacher(v_user_email, p_rai_id) 
  THEN
    RETURN QUERY
    SELECT 
      r.id as rai_id,
      r.pea_id,
      r.status as rai_status,
      r.prazo_conclusao,
      r.created_at as rai_created_at,
      
      pea.id as pea_id_full,
      pea.teacher_id,
      pea.pei_discipline_id,
      
      d.id as discipline_id,
      d.name as discipline_name,
      
      pei.id as pei_id,
      pei.school_year,
      pei.school_semester,
      pei.turno,
      pei.course_id,
      pei.course_period_id,
      pei.paee_id,
      
      c.name as course_name,
      cp.period_number,
      cp.period_type,
      
      u.id as student_id,
      u.name as student_name,
      u.identifier as student_identifier,
      
      t.name as teacher_name,
      t.email as teacher_email
    FROM rais r
    JOIN peas pea ON pea.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
    JOIN disciplines d ON d.id = pd.discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    LEFT JOIN courses c ON c.id = pei.course_id
    LEFT JOIN course_periods cp ON cp.id = pei.course_period_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.id = pa.student_id
    JOIN users t ON t.id = pea.teacher_id
    WHERE r.id = p_rai_id
      AND (
        v_is_admin
        OR v_user_id = pea.teacher_id
        OR (pa.student_id IN (SELECT gums.student_id FROM get_user_minor_students(v_user_id) gums))
      )
    LIMIT 1;
  ELSE
    -- Retornar vazio se sem permissão
    RETURN;
  END IF;
END;
$function$;