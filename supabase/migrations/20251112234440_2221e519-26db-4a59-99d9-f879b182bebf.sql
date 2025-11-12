-- =====================================================
-- CORREÇÃO DE SEGURANÇA: Políticas RLS Públicas
-- =====================================================

-- 1. CORRIGIR course_periods (estrutura de cursos)
-- Remover políticas públicas perigosas
DROP POLICY IF EXISTS "Todos podem ver anos" ON course_periods;
DROP POLICY IF EXISTS "Todos podem inserir anos" ON course_periods;
DROP POLICY IF EXISTS "Todos podem atualizar anos" ON course_periods;
DROP POLICY IF EXISTS "Todos podem deletar anos" ON course_periods;

-- Criar políticas seguras
CREATE POLICY "authenticated_view_course_periods" ON course_periods
FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY "admins_manage_course_periods" ON course_periods
FOR ALL TO authenticated
USING (has_role(auth.uid(), 'system_admin') OR has_role(auth.uid(), 'clai_admin'))
WITH CHECK (has_role(auth.uid(), 'system_admin') OR has_role(auth.uid(), 'clai_admin'));

CREATE POLICY "coordinators_manage_own_course_periods" ON course_periods
FOR ALL TO authenticated
USING (
  has_role(auth.uid(), 'coordinator') 
  AND EXISTS (
    SELECT 1 FROM courses c 
    WHERE c.id = course_periods.course_id 
      AND c.coordenador_id = auth.uid()
  )
)
WITH CHECK (
  has_role(auth.uid(), 'coordinator') 
  AND EXISTS (
    SELECT 1 FROM courses c 
    WHERE c.id = course_periods.course_id 
      AND c.coordenador_id = auth.uid()
  )
);

-- 2. CORRIGIR course_semesters (mesma estrutura de cursos)
-- Remover políticas públicas
DROP POLICY IF EXISTS "Todos podem ver semestres" ON course_semesters;
DROP POLICY IF EXISTS "Todos podem inserir semestres" ON course_semesters;
DROP POLICY IF EXISTS "Todos podem atualizar semestres" ON course_semesters;
DROP POLICY IF EXISTS "Todos podem deletar semestres" ON course_semesters;

-- Criar políticas seguras
CREATE POLICY "authenticated_view_course_semesters" ON course_semesters
FOR SELECT TO authenticated
USING (auth.uid() IS NOT NULL);

CREATE POLICY "admins_manage_course_semesters" ON course_semesters
FOR ALL TO authenticated
USING (has_role(auth.uid(), 'system_admin') OR has_role(auth.uid(), 'clai_admin'))
WITH CHECK (has_role(auth.uid(), 'system_admin') OR has_role(auth.uid(), 'clai_admin'));

-- 3. CORRIGIR notifications (sistema de notificações)
-- Remover política pública de INSERT
DROP POLICY IF EXISTS "Sistema pode inserir notificações" ON notifications;

-- Criar políticas seguras
CREATE POLICY "users_view_own_notifications" ON notifications
FOR SELECT TO authenticated
USING (user_id = auth.uid());

CREATE POLICY "users_update_own_notifications" ON notifications
FOR UPDATE TO authenticated
USING (user_id = auth.uid())
WITH CHECK (user_id = auth.uid());

CREATE POLICY "users_delete_own_notifications" ON notifications
FOR DELETE TO authenticated
USING (user_id = auth.uid());

-- Apenas admins podem inserir notificações manualmente
-- (triggers do sistema usarão SECURITY DEFINER functions)
CREATE POLICY "admins_insert_notifications" ON notifications
FOR INSERT TO authenticated
WITH CHECK (has_role(auth.uid(), 'system_admin') OR has_role(auth.uid(), 'clai_admin'));

-- 4. CORRIGIR paee_authorization_history (histórico de autorizações)
-- Remover política pública
DROP POLICY IF EXISTS "paee_auth_history_temp_select" ON paee_authorization_history;

-- Criar políticas seguras
CREATE POLICY "admins_view_auth_history" ON paee_authorization_history
FOR SELECT TO authenticated
USING (has_role(auth.uid(), 'system_admin') OR has_role(auth.uid(), 'clai_admin'));

CREATE POLICY "involved_parties_view_auth_history" ON paee_authorization_history
FOR SELECT TO authenticated
USING (
  -- Quem autorizou pode ver
  authorized_by = auth.uid()
  OR
  -- Estudante pode ver seu próprio histórico
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_history.paee_id
      AND pa.student_id = auth.uid()
  )
  OR
  -- Responsável pode ver histórico do estudante menor
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = paee_authorization_history.paee_id
      AND u.responsible_id = auth.uid()
  )
  OR
  -- Coordenador pode ver histórico de estudantes do seu curso
  EXISTS (
    SELECT 1 FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN courses c ON c.id = pei.course_id
    WHERE pa.id = paee_authorization_history.paee_id
      AND c.coordenador_id = auth.uid()
  )
);