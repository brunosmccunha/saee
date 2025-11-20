-- ========================================
-- CORREÇÃO 4: RPC para buscar authorization request de forma segura
-- ========================================
CREATE OR REPLACE FUNCTION public.get_paee_authorization_request_secure(p_paee_id uuid)
RETURNS TABLE (
  id uuid,
  paee_id uuid,
  status text,
  requested_at timestamp with time zone,
  requested_by uuid,
  responded_at timestamp with time zone,
  responded_by uuid,
  response text,
  response_data jsonb,
  confirmed_at timestamp with time zone,
  confirmed_by uuid,
  cancelled_at timestamp with time zone,
  cancelled_by uuid,
  cancel_reason text,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se o usuário pode ver este PAEE
  IF NOT user_can_view_paee(p_paee_id) THEN
    RAISE EXCEPTION 'Acesso negado ao PAEE';
  END IF;

  -- Retornar a solicitação mais recente ativa/completa (ignorar canceladas)
  RETURN QUERY
  SELECT 
    par.id,
    par.paee_id,
    par.status,
    par.requested_at,
    par.requested_by,
    par.responded_at,
    par.responded_by,
    par.response,
    par.response_data,
    par.confirmed_at,
    par.confirmed_by,
    par.cancelled_at,
    par.cancelled_by,
    par.cancel_reason,
    par.created_at,
    par.updated_at
  FROM paee_authorization_requests par
  WHERE par.paee_id = p_paee_id
    AND par.status IN ('pending_authorization', 'authorization_draft', 'completed')
  ORDER BY par.created_at DESC
  LIMIT 1;
END;
$$;

-- ========================================
-- CORREÇÃO 4: RPC para buscar authorization history de forma segura
-- ========================================
CREATE OR REPLACE FUNCTION public.get_paee_authorization_history_secure(p_paee_id uuid)
RETURNS TABLE (
  id uuid,
  paee_id uuid,
  authorized boolean,
  authorization_date timestamp with time zone,
  authorized_by uuid,
  authorizer_type text,
  authorizer_was_minor boolean,
  authorizer_age_at_time integer,
  notes text,
  created_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar se o usuário pode ver este PAEE
  IF NOT user_can_view_paee(p_paee_id) THEN
    RAISE EXCEPTION 'Acesso negado ao PAEE';
  END IF;

  -- Retornar o histórico mais recente
  RETURN QUERY
  SELECT 
    pah.id,
    pah.paee_id,
    pah.authorized,
    pah.authorization_date,
    pah.authorized_by,
    pah.authorizer_type,
    pah.authorizer_was_minor,
    pah.authorizer_age_at_time,
    pah.notes,
    pah.created_at
  FROM paee_authorization_history pah
  WHERE pah.paee_id = p_paee_id
  ORDER BY pah.authorization_date DESC
  LIMIT 1;
END;
$$;

-- ========================================
-- CORREÇÃO 3: RPC para buscar pei_modules de forma segura
-- ========================================
CREATE OR REPLACE FUNCTION public.get_pei_modules_secure(p_pei_id uuid)
RETURNS TABLE (
  id uuid,
  pei_id uuid,
  module_number integer,
  module_data jsonb,
  completed boolean,
  last_updated_by uuid,
  created_at timestamp with time zone,
  updated_at timestamp with time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_paee_id uuid;
BEGIN
  -- Buscar o PAEE_ID do PEI
  SELECT paee_id INTO v_paee_id
  FROM peis
  WHERE id = p_pei_id;

  IF v_paee_id IS NULL THEN
    RAISE EXCEPTION 'PEI não encontrado';
  END IF;

  -- Verificar se o usuário pode ver este PAEE
  IF NOT user_can_view_paee(v_paee_id) THEN
    RAISE EXCEPTION 'Acesso negado ao PEI';
  END IF;

  -- Retornar os módulos do PEI
  RETURN QUERY
  SELECT 
    pm.id,
    pm.pei_id,
    pm.module_number,
    pm.module_data,
    pm.completed,
    pm.last_updated_by,
    pm.created_at,
    pm.updated_at
  FROM pei_modules pm
  WHERE pm.pei_id = p_pei_id
  ORDER BY pm.module_number;
END;
$$;

-- ========================================
-- CORREÇÃO 1: Trigger para criar PEAs automaticamente quando disciplinas são adicionadas ao PEI
-- ========================================
CREATE OR REPLACE FUNCTION public.create_pea_on_discipline_add()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_teacher_id uuid;
  v_pea_exists boolean;
BEGIN
  -- Verificar se já existe um PEA para esta disciplina do PEI
  SELECT EXISTS(
    SELECT 1 FROM peas WHERE pei_discipline_id = NEW.id
  ) INTO v_pea_exists;

  -- Se já existe, não criar outro
  IF v_pea_exists THEN
    RETURN NEW;
  END IF;

  -- Buscar o primeiro docente ativo da disciplina
  SELECT ud.user_id INTO v_teacher_id
  FROM user_disciplines ud
  WHERE ud.discipline_id = NEW.discipline_id
    AND ud.active = true
  ORDER BY ud.created_at ASC
  LIMIT 1;

  -- Se não houver docente, não criar o PEA ainda (será criado manualmente)
  IF v_teacher_id IS NULL THEN
    RETURN NEW;
  END IF;

  -- Criar o PEA automaticamente
  INSERT INTO peas (pei_discipline_id, teacher_id, status)
  VALUES (NEW.id, v_teacher_id, 'Em elaboração')
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

-- Criar o trigger
DROP TRIGGER IF EXISTS trigger_create_pea_on_discipline_add ON pei_disciplines;
CREATE TRIGGER trigger_create_pea_on_discipline_add
  AFTER INSERT ON pei_disciplines
  FOR EACH ROW
  EXECUTE FUNCTION create_pea_on_discipline_add();

-- ========================================
-- Comentários das correções
-- ========================================
COMMENT ON FUNCTION public.get_paee_authorization_request_secure IS 'Busca solicitação de autorização do PAEE de forma segura, verificando permissões';
COMMENT ON FUNCTION public.get_paee_authorization_history_secure IS 'Busca histórico de autorização do PAEE de forma segura, verificando permissões';
COMMENT ON FUNCTION public.get_pei_modules_secure IS 'Busca módulos do PEI de forma segura, verificando permissões via PAEE';
COMMENT ON FUNCTION public.create_pea_on_discipline_add IS 'Cria automaticamente um PEA quando uma disciplina é adicionada ao PEI, se houver docente ativo';