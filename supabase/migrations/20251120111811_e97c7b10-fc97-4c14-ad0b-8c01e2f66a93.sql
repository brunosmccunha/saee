-- Corrigir ordem de parâmetros em get_paees_with_relations
-- De: user_can_view_paee(pa.id, auth.uid())
-- Para: user_can_view_paee(auth.uid(), pa.id)

DROP FUNCTION IF EXISTS public.get_paees_with_relations();

CREATE OR REPLACE FUNCTION public.get_paees_with_relations()
RETURNS TABLE (
  paee_id uuid,
  paee_group_id uuid,
  paee_student_id uuid,
  paee_status text,
  paee_created_at timestamptz,
  paee_updated_at timestamptz,
  student_name text,
  student_identifier text,
  student_email text
) 
SECURITY DEFINER
SET search_path = public
LANGUAGE plpgsql
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    pa.id as paee_id,
    pa.group_id as paee_group_id,
    pa.student_id as paee_student_id,
    pa.status as paee_status,
    pa.created_at as paee_created_at,
    pa.updated_at as paee_updated_at,
    u.name as student_name,
    u.identifier as student_identifier,
    u.email as student_email
  FROM paees pa
  JOIN users u ON u.id = pa.student_id
  -- ✅ ORDEM CORRETA: primeiro user_id (auth.uid()), depois paee_id (pa.id)
  WHERE user_can_view_paee(auth.uid(), pa.id)
  ORDER BY pa.created_at DESC;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_paees_with_relations() TO authenticated;