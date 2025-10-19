-- Etapa 1.1: Criar VIEW users_with_active_bond
CREATE OR REPLACE VIEW users_with_active_bond AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.birth_date,
  u.responsible_id,
  u.primary_bond_id,
  u.password_hash,
  u.created_at,
  ub.type as active_type,
  ub.identifier as active_identifier,
  ub.id as active_bond_id,
  ub.active as bond_active
FROM users u
LEFT JOIN user_bonds ub ON ub.user_id = u.id AND ub.active = true;

ALTER VIEW users_with_active_bond SET (security_invoker = true);

-- Etapa 1.2: Atualizar função switch_user_bond para sincronizar users.type
CREATE OR REPLACE FUNCTION public.switch_user_bond(p_user_id uuid, p_bond_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_bond_type text;
  v_bond_identifier text;
BEGIN
  -- Buscar tipo e identificador do vínculo
  SELECT type, identifier INTO v_bond_type, v_bond_identifier
  FROM user_bonds
  WHERE id = p_bond_id AND user_id = p_user_id;
  
  IF v_bond_type IS NULL THEN
    RAISE EXCEPTION 'Vínculo não pertence ao usuário';
  END IF;

  -- Desativar todos os vínculos do usuário
  UPDATE user_bonds SET active = false WHERE user_id = p_user_id;
  
  -- Ativar o vínculo selecionado
  UPDATE user_bonds SET active = true WHERE id = p_bond_id;
  
  -- Atualizar primary_bond_id E sincronizar type/identifier
  UPDATE users
  SET 
    primary_bond_id = p_bond_id,
    type = v_bond_type,
    identifier = v_bond_identifier
  WHERE id = p_user_id;
  
  RETURN true;
END;
$$;

-- Etapa 8.1: Criar funções de validação de conflito no mesmo curso

-- Verifica se usuário é docente/coordenador em um curso
CREATE OR REPLACE FUNCTION user_is_teacher_in_course(
  p_user_id uuid,
  p_course_id uuid
) RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  -- Verifica se é coordenador do curso
  SELECT EXISTS (
    SELECT 1 FROM courses
    WHERE id = p_course_id AND coordenador_id = p_user_id
  )
  OR
  -- Verifica se é docente em alguma disciplina do curso
  EXISTS (
    SELECT 1 
    FROM user_disciplines ud
    JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
    JOIN course_semesters cs ON cs.id = cd.course_semester_id
    JOIN course_years cy ON cy.id = cs.course_year_id
    WHERE cy.course_id = p_course_id
      AND ud.user_id = p_user_id
      AND ud.active = true
  );
$$;

-- Verifica se usuário é estudante em um curso
CREATE OR REPLACE FUNCTION user_is_student_in_course(
  p_user_id uuid,
  p_course_id uuid
) RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM paees p
    JOIN course_semesters cs ON cs.id = p.course_semester_id
    JOIN course_years cy ON cy.id = cs.course_year_id
    WHERE cy.course_id = p_course_id
      AND p.student_id = p_user_id
  );
$$;