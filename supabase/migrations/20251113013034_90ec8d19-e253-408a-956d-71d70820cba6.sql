-- ========================================
-- CORREÇÃO 1: Resolver erro de ambiguidade em get_all_rais_for_export()
-- ========================================

CREATE OR REPLACE FUNCTION get_all_rais_for_export()
RETURNS TABLE(
  rai_id uuid,
  rai_status text,
  pea_id uuid,
  discipline_name text,
  teacher_name text,
  student_id uuid,
  student_name text,
  student_identifier text,
  course_name text
)
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_email text;
  v_user_id uuid;
  v_is_admin boolean;
BEGIN
  v_user_email := (auth.jwt() ->> 'email');
  SELECT id INTO v_user_id FROM users WHERE email = v_user_email;
  v_is_admin := is_system_admin(v_user_email);
  
  RETURN QUERY
  SELECT 
    r.id as rai_id,
    r.status as rai_status,
    r.pea_id,
    d.name as discipline_name,
    t.name as teacher_name,
    u.id as student_id,
    u.name as student_name,
    ub.identifier as student_identifier,
    c.name as course_name
  FROM rais r
  JOIN peas p ON p.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN disciplines d ON d.id = pd.discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  JOIN users u ON u.id = pa.student_id
  JOIN users t ON t.id = p.teacher_id
  LEFT JOIN courses c ON c.id = pei.course_id
  LEFT JOIN user_bonds ub ON ub.user_id = u.id AND ub.type = 'Estudante' AND ub.active = true
  WHERE 
    v_is_admin = true
    OR (c.coordenador_id = v_user_id)
    OR (p.teacher_id = v_user_id)
    OR (pa.student_id IN (
      SELECT gums.student_id 
      FROM get_user_minor_students(v_user_id) gums
    ))
  ORDER BY r.created_at DESC;
END;
$$;

-- ========================================
-- CORREÇÃO 2: Ajustar políticas RLS de PEAs
-- Permitir apenas docentes da disciplina ou admins gerenciarem PEAs
-- ========================================

-- Remover políticas permissivas
DROP POLICY IF EXISTS "peas_insert_authenticated" ON peas;
DROP POLICY IF EXISTS "peas_update_authenticated" ON peas;
DROP POLICY IF EXISTS "peas_delete_authenticated" ON peas;

-- Criar política restritiva para INSERT
CREATE POLICY "teachers_insert_own_peas"
ON peas FOR INSERT
TO public
WITH CHECK (
  teacher_id = get_current_user_id()
  OR is_system_admin(get_current_user_email())
);

-- Criar política restritiva para UPDATE
CREATE POLICY "teachers_update_own_peas"
ON peas FOR UPDATE
TO public
USING (
  teacher_id = get_current_user_id()
  OR is_system_admin(get_current_user_email())
)
WITH CHECK (
  teacher_id = get_current_user_id()
  OR is_system_admin(get_current_user_email())
);

-- Criar política restritiva para DELETE
CREATE POLICY "teachers_delete_own_peas"
ON peas FOR DELETE
TO public
USING (
  teacher_id = get_current_user_id()
  OR is_system_admin(get_current_user_email())
);