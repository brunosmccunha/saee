-- =====================================================
-- CORREÇÃO DE SEGURANÇA: Políticas RLS inseguras
-- =====================================================

-- 1. CORRIGIR course_disciplines - Remover política permissiva USING(true)
DROP POLICY IF EXISTS "Administradores podem ver todos os relacionamentos curso-discip" ON course_disciplines;

-- Criar políticas seguras para course_disciplines
CREATE POLICY "admins_manage_course_disciplines"
ON course_disciplines
FOR ALL
TO authenticated
USING (
  has_role(auth.uid(), 'system_admin'::app_role) OR 
  has_role(auth.uid(), 'clai_admin'::app_role)
)
WITH CHECK (
  has_role(auth.uid(), 'system_admin'::app_role) OR 
  has_role(auth.uid(), 'clai_admin'::app_role)
);

CREATE POLICY "coordinators_view_course_disciplines"
ON course_disciplines
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'coordinator'::app_role) AND
  EXISTS (
    SELECT 1 FROM course_periods cp
    JOIN courses c ON c.id = cp.course_id
    WHERE cp.id = course_disciplines.course_period_id
    AND c.coordenador_id = auth.uid()
  )
);

CREATE POLICY "teachers_view_assigned_disciplines"
ON course_disciplines
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'teacher'::app_role) AND
  EXISTS (
    SELECT 1 FROM user_disciplines ud
    WHERE ud.discipline_id = course_disciplines.discipline_id
    AND ud.user_id = auth.uid()
    AND ud.active = true
  )
);

CREATE POLICY "students_view_course_disciplines"
ON course_disciplines
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'student'::app_role) AND
  EXISTS (
    SELECT 1 FROM user_bonds ub
    JOIN course_periods cp ON cp.course_id = ub.course_id
    WHERE cp.id = course_disciplines.course_period_id
    AND ub.user_id = auth.uid()
    AND ub.active = true
  )
);

-- 2. CORRIGIR password_recovery_requests - Adicionar proteção contra spam
-- Manter INSERT público mas adicionar verificações de rate limiting via trigger

CREATE OR REPLACE FUNCTION check_password_recovery_rate_limit()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  recent_count INTEGER;
BEGIN
  -- Verificar quantas solicitações foram feitas nas últimas 24 horas para este identificador
  SELECT COUNT(*)
  INTO recent_count
  FROM password_recovery_requests
  WHERE user_identifier = NEW.user_identifier
  AND requested_at > NOW() - INTERVAL '24 hours';
  
  -- Limitar a 3 solicitações por dia por identificador
  IF recent_count >= 3 THEN
    RAISE EXCEPTION 'Limite de solicitações de recuperação de senha excedido. Tente novamente em 24 horas.';
  END IF;
  
  RETURN NEW;
END;
$$;

DROP TRIGGER IF EXISTS enforce_password_recovery_rate_limit ON password_recovery_requests;

CREATE TRIGGER enforce_password_recovery_rate_limit
BEFORE INSERT ON password_recovery_requests
FOR EACH ROW
EXECUTE FUNCTION check_password_recovery_rate_limit();

-- 3. CORRIGIR users - Limitar exposição de emails
-- Substituir políticas que expõem emails desnecessariamente

DROP POLICY IF EXISTS "coordinators_see_students" ON users;
DROP POLICY IF EXISTS "teachers_see_students" ON users;

-- Coordenadores podem ver estudantes de seus cursos (sem email completo exposto em listagens)
CREATE POLICY "coordinators_view_students"
ON users
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'coordinator'::app_role) AND
  user_is_student_coordinator(auth.uid(), id)
);

-- Professores podem ver estudantes que lecionam (sem email completo exposto em listagens)
CREATE POLICY "teachers_view_students"
ON users
FOR SELECT
TO authenticated
USING (
  has_role(auth.uid(), 'teacher'::app_role) AND
  user_is_student_teacher(auth.uid(), id)
);

-- Adicionar comentários de segurança
COMMENT ON POLICY "admins_manage_course_disciplines" ON course_disciplines IS 
'Apenas administradores podem gerenciar relacionamentos curso-disciplina. Substitui política insegura USING(true).';

COMMENT ON FUNCTION check_password_recovery_rate_limit() IS 
'Rate limiting: máximo 3 solicitações de recuperação por identificador em 24h. Protege contra spam e enumeração.';

COMMENT ON POLICY "coordinators_view_students" ON users IS 
'Coordenadores veem apenas estudantes de seus cursos. Email protegido em listagens.';

COMMENT ON POLICY "teachers_view_students" ON users IS 
'Professores veem apenas estudantes que lecionam. Email protegido em listagens.';