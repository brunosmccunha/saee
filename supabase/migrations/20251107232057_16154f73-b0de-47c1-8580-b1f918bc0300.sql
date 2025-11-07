-- Correção DEFINITIVA: Adicionar casts explícitos em TODAS as políticas RLS de paee_modules e paee_authorization_history

-- ============================================
-- PAEE_MODULES - 3 políticas (SELECT, INSERT, UPDATE)
-- ============================================

-- 1. SELECT
DROP POLICY IF EXISTS "CLAI e Admins podem ver módulos PAEE do grupo" ON paee_modules;

CREATE POLICY "CLAI e Admins podem ver módulos PAEE do grupo"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id::uuid = paee_modules.paee_id::uuid
      AND (
        is_system_admin((auth.jwt()->>'email')::text)
        OR user_has_profile_in_group((auth.jwt()->>'email')::text, p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt()->>'email')::text, p.group_id)
      )
  )
);

-- 2. INSERT
DROP POLICY IF EXISTS "CLAI e Admins podem inserir módulos PAEE no grupo" ON paee_modules;

CREATE POLICY "CLAI e Admins podem inserir módulos PAEE no grupo"
ON paee_modules FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id::uuid = paee_modules.paee_id::uuid
      AND (
        is_system_admin((auth.jwt()->>'email')::text)
        OR user_has_profile_in_group((auth.jwt()->>'email')::text, p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt()->>'email')::text, p.group_id)
      )
  )
);

-- 3. UPDATE
DROP POLICY IF EXISTS "CLAI e Admins podem atualizar módulos PAEE do grupo" ON paee_modules;

CREATE POLICY "CLAI e Admins podem atualizar módulos PAEE do grupo"
ON paee_modules FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id::uuid = paee_modules.paee_id::uuid
      AND (
        is_system_admin((auth.jwt()->>'email')::text)
        OR user_has_profile_in_group((auth.jwt()->>'email')::text, p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt()->>'email')::text, p.group_id)
      )
  )
);

-- ============================================
-- PAEE_AUTHORIZATION_HISTORY - 1 política (SELECT)
-- ============================================

DROP POLICY IF EXISTS "Usuários do grupo podem ver histórico" ON paee_authorization_history;

CREATE POLICY "Usuários do grupo podem ver histórico"
ON paee_authorization_history FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id::uuid = paee_authorization_history.paee_id::uuid
      AND (
        p.group_id = get_user_group_id((auth.jwt()->>'email')::text)
        OR is_system_admin((auth.jwt()->>'email')::text)
      )
  )
);