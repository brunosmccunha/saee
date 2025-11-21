-- Função SECURITY DEFINER para buscar módulo RAI com permissão embutida
-- Resolve problema de RLS impedindo docentes de verem rai_modules

CREATE OR REPLACE FUNCTION public.get_rai_module_full_by_id(p_rai_id uuid)
RETURNS TABLE (
  rai_id uuid,
  module_number integer,
  module_data jsonb,
  completed boolean,
  last_updated_by uuid,
  created_at timestamptz,
  updated_at timestamptz
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    m.rai_id,
    m.module_number,
    m.module_data,
    m.completed,
    m.last_updated_by,
    m.created_at,
    m.updated_at
  FROM rai_modules m
  WHERE 
    m.rai_id = p_rai_id
    AND m.module_number = 1
    AND user_can_view_rai(p_rai_id);
$$;

COMMENT ON FUNCTION public.get_rai_module_full_by_id IS 'Retorna módulo RAI com verificação de permissão via user_can_view_rai. SECURITY DEFINER bypassa RLS direto em rai_modules.';