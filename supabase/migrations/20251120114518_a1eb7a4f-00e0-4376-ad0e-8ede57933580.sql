-- Criar função RPC segura para buscar módulos PAEE
CREATE OR REPLACE FUNCTION public.get_paee_modules_secure(p_paee_id uuid)
RETURNS TABLE (
  id uuid,
  paee_id uuid,
  module_number integer,
  module_data jsonb,
  completed boolean,
  last_updated_by uuid,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se o usuário pode ver este PAEE
  IF NOT user_can_view_paee(auth.uid(), p_paee_id) THEN
    RAISE EXCEPTION 'Sem permissão para visualizar módulos deste PAEE';
  END IF;

  RETURN QUERY
  SELECT
    pm.id,
    pm.paee_id,
    pm.module_number,
    pm.module_data,
    pm.completed,
    pm.last_updated_by,
    pm.created_at,
    pm.updated_at
  FROM paee_modules pm
  WHERE pm.paee_id = p_paee_id
  ORDER BY pm.module_number;
END;
$$;

GRANT EXECUTE ON FUNCTION public.get_paee_modules_secure(uuid) TO authenticated;