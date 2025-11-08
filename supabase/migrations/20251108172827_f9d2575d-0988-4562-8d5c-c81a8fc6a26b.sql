-- Fase 2: Corrigir política RLS de UPDATE na tabela peis
-- Permite que coordenadores, CLAI e administradores do grupo editem PEIs

-- Remover política antiga restritiva
DROP POLICY IF EXISTS "Coordenador pode atualizar PEI" ON peis;

-- Criar nova política completa para UPDATE
CREATE POLICY "Coordenador, CLAI e Admins podem atualizar PEI"
ON peis
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = peis.paee_id
      AND (
        -- 1. Coordenador dono do PEI
        peis.coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
        OR
        -- 2. Membro da CLAI do grupo
        user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR
        -- 3. Administrador do grupo
        is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR
        -- 4. Admin global
        is_system_admin((auth.jwt() ->> 'email'::text))
      )
  )
);