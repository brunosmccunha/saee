-- Corrigir política RLS de INSERT para tabela peis
-- Problema: uso de peis.paee_id no WITH CHECK não funciona durante INSERT
-- Solução: usar paee_id sem prefixo para referenciar valor sendo inserido

-- Remover política com erro de referência
DROP POLICY IF EXISTS "Coordenadores, CLAI e Admins podem criar PEI" ON peis;

-- Recriar com referência correta (paee_id sem prefixo peis.)
CREATE POLICY "Coordenadores, CLAI e Admins podem criar PEI"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_id  -- ✅ SEM prefixo "peis." - referencia o valor sendo inserido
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