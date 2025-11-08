-- Fase 1: Corrigir política RLS de INSERT na tabela peis
-- Permite que coordenadores, CLAI e administradores do grupo criem PEIs

-- Remover política antiga restritiva
DROP POLICY IF EXISTS "Coordenador pode criar PEI" ON peis;

-- Criar nova política completa que valida as 3 condições
CREATE POLICY "Coordenadores, CLAI e Admins podem criar PEI"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  -- Verificar se o PEI pertence a um PAEE do grupo correto
  EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = paee_id
      AND (
        -- 1. Usuário é coordenador do curso
        EXISTS (
          SELECT 1
          FROM courses c
          JOIN users u ON u.id = c.coordenador_id
          WHERE c.id = course_id
            AND u.email = (auth.jwt() ->> 'email'::text)
        )
        OR
        -- 2. Usuário é membro da CLAI do grupo
        user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR
        -- 3. Usuário é administrador do grupo
        is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR
        -- 4. Usuário é admin global
        is_system_admin((auth.jwt() ->> 'email'::text))
      )
  )
);