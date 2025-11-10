-- Corrigir função user_can_view_paee_by_teaching com JOIN correto
DROP FUNCTION IF EXISTS public.user_can_view_paee_by_teaching(text, uuid) CASCADE;

CREATE OR REPLACE FUNCTION public.user_can_view_paee_by_teaching(p_user_email text, p_paee_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Professor pode ver PAEE se leciona QUALQUER disciplina do curso do aluno
  -- Caminho correto: paees → peis → course_periods → course_disciplines → user_disciplines
  RETURN EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN course_periods cp ON cp.course_id = pei.course_id
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE pa.id = p_paee_id
      AND ud.user_id = v_user_id
      AND ud.active = true
      AND cd.active = true
  );
END;
$$;

-- Recriar política usando a função corrigida
DROP POLICY IF EXISTS "Professores podem ver PAEEs" ON paees;
CREATE POLICY "Professores podem ver PAEEs"
ON paees FOR SELECT
USING (user_can_view_paee_by_teaching((auth.jwt() ->> 'email'), id));