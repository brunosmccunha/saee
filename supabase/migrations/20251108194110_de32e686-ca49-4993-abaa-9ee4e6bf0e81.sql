-- Criar trigger para preencher coordinator_id e created_by automaticamente
-- A função public.set_pei_creator() já existe, apenas criamos o trigger

DROP TRIGGER IF EXISTS trigger_set_pei_creator ON public.peis;

CREATE TRIGGER trigger_set_pei_creator
BEFORE INSERT ON public.peis
FOR EACH ROW
EXECUTE FUNCTION public.set_pei_creator();