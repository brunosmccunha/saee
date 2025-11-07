-- FASE 3: Adicionar políticas RLS de DELETE para paee_modules e paee_authorization_history

-- Permitir CLAI e Admins deletarem módulos PAEE do grupo
CREATE POLICY "CLAI e Admins podem deletar módulos PAEE do grupo"
ON paee_modules FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_modules.paee_id
      AND (
        is_system_admin((auth.jwt()->>'email')::text)
        OR user_has_profile_in_group((auth.jwt()->>'email')::text, p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt()->>'email')::text, p.group_id)
      )
  )
);

-- Permitir admins deletarem histórico de autorização
CREATE POLICY "Admins podem deletar histórico de autorização"
ON paee_authorization_history FOR DELETE
USING (
  is_system_admin((auth.jwt()->>'email')::text)
  OR EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_authorization_history.paee_id
      AND is_group_admin((auth.jwt()->>'email')::text, p.group_id)
  )
);