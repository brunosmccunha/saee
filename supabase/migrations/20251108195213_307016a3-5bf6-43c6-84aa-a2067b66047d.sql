-- Função para preencher coordinator_id e created_by automaticamente
CREATE OR REPLACE FUNCTION auto_fill_pei_user_fields()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Buscar public.users.id baseado em auth.uid()
  SELECT u.id INTO v_user_id
  FROM users u
  WHERE u.email = (auth.jwt() ->> 'email'::text)
  LIMIT 1;
  
  -- Se coordinator_id não foi informado, preencher automaticamente
  IF NEW.coordinator_id IS NULL THEN
    NEW.coordinator_id := v_user_id;
  END IF;
  
  -- Se created_by não foi informado, preencher automaticamente
  IF NEW.created_by IS NULL THEN
    NEW.created_by := v_user_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger BEFORE INSERT para preencher automaticamente
DROP TRIGGER IF EXISTS trigger_auto_fill_pei_user_fields ON peis;
CREATE TRIGGER trigger_auto_fill_pei_user_fields
  BEFORE INSERT ON peis
  FOR EACH ROW
  EXECUTE FUNCTION auto_fill_pei_user_fields();

COMMENT ON FUNCTION auto_fill_pei_user_fields() IS 'Preenche automaticamente coordinator_id e created_by com o ID do usuário autenticado (converte auth.uid() para public.users.id)';
