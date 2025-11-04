-- Habilitar RLS na tabela user_bonds se ainda não estiver habilitado
ALTER TABLE user_bonds ENABLE ROW LEVEL SECURITY;

-- Remover políticas antigas se existirem
DROP POLICY IF EXISTS "Usuários autenticados podem ver bonds" ON user_bonds;
DROP POLICY IF EXISTS "Usuários podem ver bonds do seu grupo" ON user_bonds;
DROP POLICY IF EXISTS "Admins e usuários podem ver seus bonds" ON user_bonds;
DROP POLICY IF EXISTS "Admins e usuários podem criar bonds" ON user_bonds;
DROP POLICY IF EXISTS "Admins e usuários podem atualizar bonds" ON user_bonds;
DROP POLICY IF EXISTS "Admins podem deletar bonds" ON user_bonds;

-- Criar política simples: usuários autenticados do mesmo grupo podem ver bonds
CREATE POLICY "Usuários podem ver bonds do seu grupo"
ON user_bonds FOR SELECT
TO authenticated
USING (
  -- Admins globais veem tudo
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  -- Usuários do mesmo grupo podem ver bonds
  user_id IN (
    SELECT id FROM users 
    WHERE get_user_group_id((auth.jwt() ->> 'email'::text)) = 
          get_user_group_id((SELECT email FROM users WHERE id = user_bonds.user_id))
  )
  OR
  -- Usuário pode ver seus próprios bonds
  user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
);

-- Permitir que usuários autenticados criem seus próprios bonds
CREATE POLICY "Usuários podem criar bonds"
ON user_bonds FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
);

-- Permitir que usuários atualizem seus próprios bonds
CREATE POLICY "Usuários podem atualizar bonds"
ON user_bonds FOR UPDATE
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
);

-- Permitir que admins globais deletem bonds
CREATE POLICY "Admins podem deletar bonds"
ON user_bonds FOR DELETE
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)));