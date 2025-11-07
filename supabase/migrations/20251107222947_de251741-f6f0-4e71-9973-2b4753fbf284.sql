-- FASE 1: Limpar políticas INSERT conflitantes e criar política única

-- Remover políticas INSERT conflitantes
DROP POLICY IF EXISTS "CLAI e Admins podem criar PAEEs no grupo" ON paees;
DROP POLICY IF EXISTS "Todos autenticados podem inserir PAEEs" ON paees;

-- Criar política única e consistente para INSERT
-- Permite que usuários autenticados criem PAEEs se:
-- 1. Forem admin do sistema, OU
-- 2. Tiverem perfil Administradores ou CLAI no grupo onde estão criando
CREATE POLICY "Usuários autenticados podem criar PAEEs"
ON paees FOR INSERT
WITH CHECK (
  auth.uid() IS NOT NULL
  AND (
    -- Sistema admin pode criar em qualquer grupo
    is_system_admin((auth.jwt() ->> 'email'::text))
    -- OU usuário pertence ao grupo onde está criando o PAEE
    OR EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN users u ON u.id = up.user_id
      WHERE u.email = (auth.jwt() ->> 'email'::text)
        AND p.group_id = paees.group_id
        AND p.name IN ('Administradores', 'CLAI')
    )
  )
);

COMMENT ON POLICY "Usuários autenticados podem criar PAEEs" ON paees IS 
'Permite criação de PAEEs por admins do sistema ou usuários com perfil Administradores/CLAI no grupo específico';