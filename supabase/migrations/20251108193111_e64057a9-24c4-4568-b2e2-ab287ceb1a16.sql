-- Função que preenche coordinator_id e created_by automaticamente
-- Converte auth.uid() → auth.users.email → public.users.id
CREATE OR REPLACE FUNCTION public.set_pei_creator()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_id uuid;
  _user_email text;
BEGIN
  -- Buscar email do auth.uid()
  SELECT email INTO _user_email
  FROM auth.users
  WHERE id = auth.uid();
  
  -- Se não encontrou email, retornar erro
  IF _user_email IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;
  
  -- Buscar public.users.id correspondente
  SELECT id INTO _user_id
  FROM public.users
  WHERE email = _user_email;
  
  -- Se não encontrou usuário na tabela public, retornar erro
  IF _user_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não encontrado na tabela public.users';
  END IF;
  
  -- Preencher campos se estiverem NULL
  IF NEW.coordinator_id IS NULL THEN
    NEW.coordinator_id := _user_id;
  END IF;
  
  IF NEW.created_by IS NULL THEN
    NEW.created_by := _user_id;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Criar trigger na tabela peis (BEFORE INSERT)
DROP TRIGGER IF EXISTS trigger_set_pei_creator ON public.peis;

CREATE TRIGGER trigger_set_pei_creator
BEFORE INSERT ON public.peis
FOR EACH ROW
EXECUTE FUNCTION public.set_pei_creator();