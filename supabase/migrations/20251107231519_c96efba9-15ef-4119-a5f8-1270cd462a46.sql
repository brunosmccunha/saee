-- Corrigir políticas RLS com casts explícitos para resolver erro "operator does not exist: uuid = text"

-- DROP políticas antigas que causam o erro
DROP POLICY IF EXISTS "CLAI e Admins podem deletar módulos PAEE do grupo" ON paee_modules;
DROP POLICY IF EXISTS "Admins podem deletar histórico de autorização" ON paee_authorization_history;

-- Recriar políticas DELETE com CASTS EXPLÍCITOS em todas as comparações
CREATE POLICY "CLAI e Admins podem deletar módulos PAEE do grupo"
ON paee_modules FOR DELETE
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

CREATE POLICY "Admins podem deletar histórico de autorização"
ON paee_authorization_history FOR DELETE
USING (
  is_system_admin((auth.jwt()->>'email')::text)
  OR EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id::uuid = paee_authorization_history.paee_id::uuid
      AND is_group_admin((auth.jwt()->>'email')::text, p.group_id)
  )
);