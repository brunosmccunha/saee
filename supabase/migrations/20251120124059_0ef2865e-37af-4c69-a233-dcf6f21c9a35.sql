-- ✅ CORREÇÃO 1: Ajustar tipo de retorno da RPC get_paee_authorization_request_secure
-- O problema: função retorna timestamp without time zone, mas estava declarada como timestamp with time zone

DROP FUNCTION IF EXISTS get_paee_authorization_request_secure(uuid);

CREATE OR REPLACE FUNCTION get_paee_authorization_request_secure(p_paee_id uuid)
RETURNS TABLE(
  id uuid,
  paee_id uuid,
  status text,
  requested_at timestamp without time zone,  -- ✅ CORRIGIDO: era 'with time zone'
  requested_by uuid,
  responded_at timestamp without time zone,  -- ✅ CORRIGIDO: era 'with time zone'
  responded_by uuid,
  response text,
  response_data jsonb,
  confirmed_at timestamp without time zone,  -- ✅ CORRIGIDO: era 'with time zone'
  confirmed_by uuid,
  cancelled_at timestamp without time zone,  -- ✅ CORRIGIDO: era 'with time zone'
  cancelled_by uuid,
  cancel_reason text
)
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    id,
    paee_id,
    status,
    requested_at,
    requested_by,
    responded_at,
    responded_by,
    response,
    response_data,
    confirmed_at,
    confirmed_by,
    cancelled_at,
    cancelled_by,
    cancel_reason
  FROM paee_authorization_requests
  WHERE paee_authorization_requests.paee_id = p_paee_id
    AND user_can_view_paee(p_paee_id)
  ORDER BY requested_at DESC
  LIMIT 1;
$$;

-- ✅ CORREÇÃO 2: Garantir que a política RLS de paees permite docentes visualizarem
-- Recriar a política SELECT para garantir que usa user_can_view_paee

DROP POLICY IF EXISTS "paees_select_policy" ON paees;

CREATE POLICY "paees_select_policy" 
ON paees 
FOR SELECT 
USING (user_can_view_paee(id));

COMMENT ON POLICY "paees_select_policy" ON paees IS 
'Permite visualizar PAEEs se: é o próprio estudante, é responsável do estudante, é admin do grupo, é coordenador do curso, é docente de disciplina do PEI, ou é membro da Administração Geral';
