-- Remover a versão da função que causa ambiguidade (a com p_ip_address inet DEFAULT NULL)
DROP FUNCTION IF EXISTS public.validate_activation_code(text, inet);

-- Verificar quais versões permanecem
DO $$
DECLARE
  func_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO func_count
  FROM pg_proc p
  JOIN pg_namespace n ON p.pronamespace = n.oid
  WHERE n.nspname = 'public' AND p.proname = 'validate_activation_code';
  
  IF func_count = 0 THEN
    RAISE EXCEPTION 'ERRO: Nenhuma versão da função permaneceu após remoção!';
  END IF;
  
  RAISE NOTICE 'Sucesso: % versão(ões) da função validate_activation_code permanecem', func_count;
END $$;