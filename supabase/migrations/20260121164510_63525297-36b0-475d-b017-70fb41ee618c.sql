-- Adicionar coluna active na tabela users
ALTER TABLE public.users ADD COLUMN IF NOT EXISTS active BOOLEAN DEFAULT true NOT NULL;

-- Garantir que todos os usuários existentes estejam ativos
UPDATE public.users SET active = true WHERE active IS NULL;

-- Índice para performance em consultas que filtram por status
CREATE INDEX IF NOT EXISTS idx_users_active ON users(active);

-- Comentário descritivo
COMMENT ON COLUMN public.users.active IS 'Indica se o usuário está ativo no sistema. Usuários inativos não podem fazer login.';

-- Dropar a view existente e recriar com a coluna active
DROP VIEW IF EXISTS public.users_safe_list;

CREATE VIEW public.users_safe_list AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change,
  u.active
FROM users u;

-- Política para permitir UPDATE do campo active por admins
DROP POLICY IF EXISTS "admins_update_user_active" ON users;
CREATE POLICY "admins_update_user_active" ON users
  FOR UPDATE
  USING (
    is_administracao_geral_admin(auth.uid())
    OR is_system_admin(auth.uid())
  )
  WITH CHECK (
    is_administracao_geral_admin(auth.uid())
    OR is_system_admin(auth.uid())
  );