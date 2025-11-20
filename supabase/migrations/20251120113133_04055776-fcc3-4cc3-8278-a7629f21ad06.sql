-- Etapa 1: Limpar permissões inadequadas de Professores
WITH professor_profiles AS (
  SELECT id
  FROM profiles
  WHERE name = 'Professores'
)
DELETE FROM permissions
WHERE profile_id IN (SELECT id FROM professor_profiles)
  AND permission IN (
    'edit_paee',
    'delete_paee',
    'add_paee',
    'edit_pei',
    'delete_pei',
    'add_pei'
  );

-- Etapa 2: Criar função segura para detalhes do PAEE
CREATE OR REPLACE FUNCTION public.get_paee_details_secure(p_paee_id uuid)
RETURNS TABLE (
  id uuid,
  group_id uuid,
  student_id uuid,
  status text,
  created_at timestamptz,
  updated_at timestamptz,
  created_by uuid,
  authorization_status text,
  student_name text,
  student_identifier text,
  student_email text,
  student_birth_date date
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Garante que só vê se passar na regra de visibilidade
  IF NOT user_can_view_paee(auth.uid(), p_paee_id) THEN
    RAISE EXCEPTION 'Você não tem permissão para visualizar este PAEE';
  END IF;

  RETURN QUERY
  SELECT
    pa.id,
    pa.group_id,
    pa.student_id,
    pa.status,
    pa.created_at,
    pa.updated_at,
    pa.created_by,
    pa.authorization_status,
    u.name as student_name,
    u.identifier as student_identifier,
    u.email as student_email,
    u.birth_date as student_birth_date
  FROM paees pa
  LEFT JOIN users u ON u.id = pa.student_id
  WHERE pa.id = p_paee_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_paee_details_secure(uuid) TO authenticated;

-- Etapa 3: Criar função segura para dados básicos de PEI (para usar em Demandas)
CREATE OR REPLACE FUNCTION public.get_pei_basic_secure(p_pei_id uuid)
RETURNS TABLE (
  id uuid,
  paee_id uuid,
  course_id uuid,
  turno text,
  school_semester text,
  school_year integer
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se pode ver o PEI através do PAEE
  IF NOT EXISTS (
    SELECT 1 FROM peis WHERE peis.id = p_pei_id 
    AND user_can_view_paee(auth.uid(), peis.paee_id)
  ) THEN
    RAISE EXCEPTION 'Você não tem permissão para visualizar este PEI';
  END IF;

  RETURN QUERY
  SELECT
    pei.id,
    pei.paee_id,
    pei.course_id,
    pei.turno,
    pei.school_semester,
    pei.school_year::integer
  FROM peis pei
  WHERE pei.id = p_pei_id;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_pei_basic_secure(uuid) TO authenticated;