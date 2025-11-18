-- ========================================
-- CORREÇÃO DE RECURSÃO INFINITA EM RLS
-- Criar funções SECURITY DEFINER para quebrar ciclos
-- ========================================

-- 1. Função auxiliar: verifica se usuário é coordenador da disciplina
CREATE OR REPLACE FUNCTION user_is_discipline_coordinator(
  _user_id uuid,
  _discipline_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM course_disciplines cd
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN courses c ON c.id = cp.course_id
    WHERE cd.discipline_id = _discipline_id
      AND c.coordenador_id = _user_id
  )
$$;

-- 2. Função auxiliar: verifica se usuário pode gerenciar user_discipline
CREATE OR REPLACE FUNCTION user_can_manage_user_discipline(
  _user_id uuid,
  _discipline_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public, pg_temp
AS $$
  SELECT 
    is_system_admin(_user_id)
    OR EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN disciplines d ON d.group_id = p.group_id
      WHERE up.user_id = _user_id
        AND d.id = _discipline_id
        AND p.name IN ('Administradores', 'CLAI')
    )
    OR EXISTS (
      SELECT 1
      FROM course_disciplines cd
      JOIN course_periods cp ON cp.id = cd.course_period_id
      JOIN courses c ON c.id = cp.course_id
      WHERE cd.discipline_id = _discipline_id
        AND c.coordenador_id = _user_id
    )
$$;

-- 3. Atualizar política em disciplines para usar a nova função
DROP POLICY IF EXISTS coordinators_manage_course_disciplines ON disciplines;

CREATE POLICY coordinators_manage_course_disciplines
ON disciplines
FOR ALL
TO public
USING (
  has_role(auth.uid(), 'coordinator'::app_role)
  AND user_is_discipline_coordinator(auth.uid(), id)
);

-- 4. Atualizar políticas em user_disciplines para usar a nova função
DROP POLICY IF EXISTS user_disciplines_select ON user_disciplines;
CREATE POLICY user_disciplines_select
ON user_disciplines
FOR SELECT
TO public
USING (
  user_can_manage_user_discipline(auth.uid(), discipline_id)
  OR user_id = auth.uid()
);

DROP POLICY IF EXISTS user_disciplines_insert ON user_disciplines;
CREATE POLICY user_disciplines_insert
ON user_disciplines
FOR INSERT
TO public
WITH CHECK (
  user_can_manage_user_discipline(auth.uid(), discipline_id)
);

DROP POLICY IF EXISTS user_disciplines_update ON user_disciplines;
CREATE POLICY user_disciplines_update
ON user_disciplines
FOR UPDATE
TO public
USING (
  user_can_manage_user_discipline(auth.uid(), discipline_id)
);

DROP POLICY IF EXISTS user_disciplines_delete ON user_disciplines;
CREATE POLICY user_disciplines_delete
ON user_disciplines
FOR DELETE
TO public
USING (
  user_can_manage_user_discipline(auth.uid(), discipline_id)
);

-- ========================================
-- FIM DA MIGRAÇÃO
-- ========================================