-- Corrigir o search_path da função de atualização do timestamp
DROP TRIGGER IF EXISTS update_paees_updated_at ON public.paees;
DROP FUNCTION IF EXISTS public.update_paees_updated_at();

CREATE OR REPLACE FUNCTION public.update_paees_updated_at()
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

CREATE TRIGGER update_paees_updated_at
  BEFORE UPDATE ON public.paees
  FOR EACH ROW
  EXECUTE FUNCTION public.update_paees_updated_at();