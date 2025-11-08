-- Remover trigger se existir (pode falhar silenciosamente se não existir)
DO $$
BEGIN
  DROP TRIGGER IF EXISTS trigger_set_pei_creator ON public.peis;
EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE 'Trigger não existia, criando novo';
END $$;

-- Criar o trigger
CREATE TRIGGER trigger_set_pei_creator
BEFORE INSERT ON public.peis
FOR EACH ROW
EXECUTE FUNCTION public.set_pei_creator();