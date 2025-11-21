-- ========================================
-- CORREÇÃO FINAL DE SEGURANÇA - 3 FASES
-- Elimina 2 erros críticos + 1 warning
-- ========================================

-- ========================================
-- FASE 1: Corrigir RLS da Tabela users
-- ========================================

-- Dropar políticas antigas de SELECT (manter apenas RESTRICTIVE)
DROP POLICY IF EXISTS "users_view_own_data" ON users;
DROP POLICY IF EXISTS "users_view_by_system_admin" ON users;
DROP POLICY IF EXISTS "users_view_by_group_admin" ON users;
DROP POLICY IF EXISTS "users_view_by_coordinator" ON users;
DROP POLICY IF EXISTS "users_view_by_teacher" ON users;
DROP POLICY IF EXISTS "users_view_minors_by_guardian" ON users;

-- 1. Usuário vê seus próprios dados
CREATE POLICY "users_view_own_data" ON users
FOR SELECT
USING (id = auth.uid());

-- 2. Admin global vê tudo
CREATE POLICY "users_view_by_system_admin" ON users
FOR SELECT
USING (is_system_admin(auth.uid()));

-- 3. Admin de grupo vê usuários do seu grupo
CREATE POLICY "users_view_by_group_admin" ON users
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administrador', 'Administradores', 'CLAI')
      AND (
        -- Usuários em vínculos de cursos do mesmo grupo
        users.id IN (
          SELECT ub.user_id FROM user_bonds ub
          JOIN courses c ON c.id = ub.course_id
          WHERE c.group_id = p.group_id
        )
        -- Coordenadores de cursos do mesmo grupo
        OR users.id IN (
          SELECT c.coordenador_id FROM courses c
          WHERE c.group_id = p.group_id
        )
      )
  )
);

-- 4. Coordenador vê estudantes dos seus cursos
CREATE POLICY "users_view_by_coordinator" ON users
FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM courses c
    JOIN user_bonds ub ON ub.course_id = c.id
    WHERE c.coordenador_id = auth.uid()
      AND ub.user_id = users.id
      AND ub.type = 'Estudante'
      AND ub.active = true
  )
);

-- 5. Professor vê estudantes das suas disciplinas
CREATE POLICY "users_view_by_teacher" ON users
FOR SELECT
USING (
  EXISTS (
    SELECT 1 
    FROM user_disciplines ud
    JOIN course_disciplines cd ON cd.discipline_id = ud.discipline_id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    JOIN user_bonds ub ON ub.course_id = cp.course_id
    WHERE ud.user_id = auth.uid()
      AND ud.active = true
      AND ub.user_id = users.id
      AND ub.type = 'Estudante'
      AND ub.active = true
  )
);

-- 6. Responsável vê menores sob sua tutela
CREATE POLICY "users_view_minors_by_guardian" ON users
FOR SELECT
USING (users.responsible_id = auth.uid());

-- ========================================
-- FASE 2: Corrigir RLS da Tabela activation_attempts
-- ========================================

-- Dropar política antiga se existir
DROP POLICY IF EXISTS "block_manual_modifications_activation_attempts" ON activation_attempts;

-- Bloquear INSERT/UPDATE/DELETE manual (apenas funções SECURITY DEFINER podem inserir)
CREATE POLICY "block_manual_modifications_activation_attempts" ON activation_attempts
AS RESTRICTIVE
FOR ALL
USING (false)
WITH CHECK (false);

-- ========================================
-- FASE 3: Remover View deadline_alerts_view
-- ========================================

-- Dropar view (aplicação usa apenas a RPC get_user_deadline_alerts)
DROP VIEW IF EXISTS deadline_alerts_view CASCADE;

-- ========================================
-- FIM DA CORREÇÃO
-- ========================================
-- Resultado esperado:
-- ✅ ZERO erros de segurança críticos
-- ✅ Tabela users com hierarquia real
-- ✅ Tabela activation_attempts protegida
-- ✅ View removida (app usa RPC segura)
-- ========================================