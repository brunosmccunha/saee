-- Forçar remoção completa da política incorreta
DROP POLICY IF EXISTS "Coordenadores, CLAI e Admins podem criar PEI" ON peis CASCADE;

-- Recriar política com referência correta ao paee_id
-- CRÍTICO: Durante INSERT, a row ainda não existe em peis, então não pode usar peis.paee_id
CREATE POLICY "Coordenadores, CLAI e Admins podem criar PEI"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_id  -- Referencia o valor sendo inserido (SEM prefixo peis.)
      AND (
        -- Membro da CLAI do grupo
        user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR
        -- Administrador do grupo
        is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR
        -- Coordenador de qualquer curso no grupo
        EXISTS (
          SELECT 1 FROM courses c
          JOIN users u ON u.id = c.coordenador_id
          WHERE c.group_id = pa.group_id
            AND u.email = (auth.jwt() ->> 'email'::text)
        )
      )
  )
);

-- Adicionar comentário explicativo
COMMENT ON POLICY "Coordenadores, CLAI e Admins podem criar PEI" ON peis IS
'Permite INSERT para CLAI, Admins e Coordenadores do grupo. Usa paee_id sem prefixo pois a row ainda não existe durante INSERT.';