-- 1. Criar tabela de vínculos (bonds)
CREATE TABLE user_bonds (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  type text NOT NULL,
  identifier text NOT NULL,
  active boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  
  -- Um usuário pode ter múltiplos vínculos, mas cada combinação type+identifier é única
  UNIQUE(user_id, type, identifier)
);

-- Índices para performance
CREATE INDEX idx_user_bonds_user_id ON user_bonds(user_id);
CREATE INDEX idx_user_bonds_identifier ON user_bonds(identifier);
CREATE INDEX idx_user_bonds_active ON user_bonds(active);
CREATE INDEX idx_user_bonds_type ON user_bonds(type);

-- 2. Adicionar coluna primary_bond_id na tabela users
ALTER TABLE users 
ADD COLUMN primary_bond_id uuid REFERENCES user_bonds(id) ON DELETE SET NULL;

-- 3. Função para obter vínculo ativo de um usuário por email
CREATE OR REPLACE FUNCTION get_user_active_bond(user_email text)
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ub.id
  FROM user_bonds ub
  JOIN users u ON u.id = ub.user_id
  WHERE u.email = user_email
  AND ub.active = true
  ORDER BY ub.created_at DESC
  LIMIT 1
$$;

-- 4. Função para trocar vínculo ativo
CREATE OR REPLACE FUNCTION switch_user_bond(
  p_user_id uuid,
  p_bond_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se o vínculo pertence ao usuário
  IF NOT EXISTS (
    SELECT 1 FROM user_bonds 
    WHERE id = p_bond_id AND user_id = p_user_id
  ) THEN
    RAISE EXCEPTION 'Vínculo não pertence ao usuário';
  END IF;

  -- Desativar todos os vínculos do usuário
  UPDATE user_bonds
  SET active = false
  WHERE user_id = p_user_id;
  
  -- Ativar o vínculo selecionado
  UPDATE user_bonds
  SET active = true
  WHERE id = p_bond_id
  AND user_id = p_user_id;
  
  -- Atualizar primary_bond_id do usuário
  UPDATE users
  SET primary_bond_id = p_bond_id
  WHERE id = p_user_id;
  
  RETURN true;
END;
$$;

-- 5. Trigger para atualizar updated_at em user_bonds
CREATE OR REPLACE FUNCTION update_user_bonds_updated_at()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$;

CREATE TRIGGER update_user_bonds_timestamp
BEFORE UPDATE ON user_bonds
FOR EACH ROW
EXECUTE FUNCTION update_user_bonds_updated_at();

-- 6. Migrar dados existentes para user_bonds
-- Criar um vínculo para cada usuário existente baseado em type e identifier
INSERT INTO user_bonds (user_id, type, identifier, active)
SELECT id, type, identifier, true
FROM users
WHERE type IS NOT NULL AND identifier IS NOT NULL;

-- 7. Atualizar primary_bond_id com o vínculo criado
UPDATE users u
SET primary_bond_id = ub.id
FROM user_bonds ub
WHERE u.id = ub.user_id;

-- 8. Enable RLS em user_bonds
ALTER TABLE user_bonds ENABLE ROW LEVEL SECURITY;

-- 9. Políticas RLS para user_bonds
-- Usuários podem ver seus próprios vínculos
CREATE POLICY "Usuários podem ver seus próprios vínculos"
ON user_bonds
FOR SELECT
TO authenticated
USING (
  user_id = (SELECT id FROM users WHERE email = (auth.jwt()->>'email'))
);

-- Apenas admins podem inserir vínculos
CREATE POLICY "Admins podem inserir vínculos"
ON user_bonds
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin((auth.jwt()->>'email'))
);

-- Apenas admins podem atualizar vínculos
CREATE POLICY "Admins podem atualizar vínculos"
ON user_bonds
FOR UPDATE
TO authenticated
USING (
  is_system_admin((auth.jwt()->>'email'))
);

-- Apenas admins podem deletar vínculos
CREATE POLICY "Admins podem deletar vínculos"
ON user_bonds
FOR DELETE
TO authenticated
USING (
  is_system_admin((auth.jwt()->>'email'))
);