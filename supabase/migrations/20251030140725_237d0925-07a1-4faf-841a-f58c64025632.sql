-- Criar vínculos automáticos para todos os usuários sem vínculos ativos
INSERT INTO user_bonds (user_id, type, identifier, active)
SELECT 
  u.id,
  u.type,
  u.identifier,
  true
FROM users u
WHERE NOT EXISTS (
  SELECT 1 FROM user_bonds ub 
  WHERE ub.user_id = u.id 
  AND ub.active = true
)
AND u.identifier IS NOT NULL
AND u.identifier != '';

-- Função para criar vínculo automático ao inserir novo usuário
CREATE OR REPLACE FUNCTION create_automatic_user_bond()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Criar vínculo apenas se o usuário tiver identifier
  IF NEW.identifier IS NOT NULL AND NEW.identifier != '' THEN
    INSERT INTO user_bonds (user_id, type, identifier, active)
    VALUES (NEW.id, NEW.type, NEW.identifier, true)
    ON CONFLICT DO NOTHING;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Trigger para criar vínculo ao inserir usuário
DROP TRIGGER IF EXISTS trigger_create_automatic_user_bond ON users;
CREATE TRIGGER trigger_create_automatic_user_bond
AFTER INSERT ON users
FOR EACH ROW
EXECUTE FUNCTION create_automatic_user_bond();