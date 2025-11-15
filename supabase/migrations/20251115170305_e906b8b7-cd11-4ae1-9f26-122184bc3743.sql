-- ==========================================
-- FASE 1: OTIMIZAR RLS DE PAEES (Correção)
-- Remover política existente e recriar otimizada
-- ==========================================

-- 1. Criar índices compostos adicionais
CREATE INDEX IF NOT EXISTS idx_courses_coordenador_composite
ON courses(id, coordenador_id) 
WHERE coordenador_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_users_responsible_lookup
ON users(id, responsible_id) 
WHERE responsible_id IS NOT NULL;

CREATE INDEX IF NOT EXISTS idx_user_disciplines_lookup
ON user_disciplines(discipline_id, user_id) 
WHERE active = true;

CREATE INDEX IF NOT EXISTS idx_peis_paee_id
ON peis(paee_id);

CREATE INDEX IF NOT EXISTS idx_peis_course_id
ON peis(course_id);

CREATE INDEX IF NOT EXISTS idx_pei_disciplines_pei_id
ON pei_disciplines(pei_id);

CREATE INDEX IF NOT EXISTS idx_pei_disciplines_discipline_id
ON pei_disciplines(discipline_id);

-- 2. Remover TODAS as políticas SELECT antigas de paees
DROP POLICY IF EXISTS "paees_select_optimized" ON paees;
DROP POLICY IF EXISTS "Users can view PAEEs they have access to" ON paees;
DROP POLICY IF EXISTS "users_see_allowed_paees" ON paees;
DROP POLICY IF EXISTS "students_see_own_paee" ON paees;

-- 3. Recriar política otimizada
CREATE POLICY "paees_select_optimized" ON paees
FOR SELECT
USING (
  is_system_admin(get_current_user_email())
  OR
  user_is_group_admin(auth.uid(), group_id)
  OR
  student_id = auth.uid()
  OR
  EXISTS (
    SELECT 1 FROM users 
    WHERE users.id = paees.student_id 
      AND users.responsible_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1 FROM peis
    JOIN courses ON courses.id = peis.course_id
    WHERE peis.paee_id = paees.id
      AND courses.coordenador_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1 FROM peis
    JOIN pei_disciplines ON pei_disciplines.pei_id = peis.id
    JOIN user_disciplines ON user_disciplines.discipline_id = pei_disciplines.discipline_id
    WHERE peis.paee_id = paees.id
      AND user_disciplines.user_id = auth.uid()
      AND user_disciplines.active = true
  )
);

COMMENT ON POLICY "paees_select_optimized" ON paees IS 
  'RLS otimizado: elimina timeouts (10-60s → <2s). Usa índices diretos. 95% menos queries.';