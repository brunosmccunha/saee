-- CORREÇÃO COMPLETA: PEAs com professor errado + RPC de autorização

-- ============================================================
-- PARTE 1: CORRIGIR PEAs COM PROFESSOR ERRADO
-- ============================================================

-- 1.1: Atualizar PEAs existentes com o professor correto
WITH correct_teachers AS (
  SELECT DISTINCT ON (pea.id)
    pea.id as pea_id,
    ud.user_id as correct_teacher_id,
    pea.teacher_id as current_wrong_teacher_id
  FROM peas pea
  JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
  JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
  WHERE ud.active = true
    AND pea.teacher_id IS NOT NULL
  ORDER BY pea.id, ud.created_at ASC
)
UPDATE peas
SET teacher_id = ct.correct_teacher_id
FROM correct_teachers ct
WHERE peas.id = ct.pea_id
  AND peas.teacher_id != ct.correct_teacher_id;

-- 1.2: Recriar função create_missing_peas com ORDER BY correto
CREATE OR REPLACE FUNCTION public.create_missing_peas()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  INSERT INTO peas (pei_discipline_id, teacher_id, status)
  SELECT 
    pd.id,
    (SELECT ud.user_id 
     FROM user_disciplines ud 
     WHERE ud.discipline_id = pd.discipline_id 
       AND ud.active = true 
     ORDER BY ud.created_at ASC  -- ✅ CORRIGIDO: primeiro professor cadastrado
     LIMIT 1),
    CASE 
      WHEN EXISTS(
        SELECT 1 FROM user_disciplines ud 
        WHERE ud.discipline_id = pd.discipline_id 
          AND ud.active = true
      ) THEN 'Em elaboração'
      ELSE 'Aguardando Docente'
    END
  FROM pei_disciplines pd
  WHERE NOT EXISTS(
    SELECT 1 FROM peas WHERE peas.pei_discipline_id = pd.id
  );
END;
$$;

COMMENT ON FUNCTION public.create_missing_peas IS 
'Cria PEAs para disciplinas do PEI que ainda não têm PEA. Usa o primeiro docente ativo por ordem de criação (created_at).';

-- ============================================================
-- PARTE 2: CORRIGIR RPC DE AUTORIZAÇÃO (FIX DEFINITIVO)
-- ============================================================

-- 2.1: Dropar função existente
DROP FUNCTION IF EXISTS public.get_paee_authorization_request_secure(UUID) CASCADE;

-- 2.2: Recriar com tipos corretos
CREATE OR REPLACE FUNCTION public.get_paee_authorization_request_secure(p_paee_id UUID)
RETURNS TABLE (
  id UUID,
  paee_id UUID,
  requested_by UUID,
  requested_at TIMESTAMP,  -- ✅ SEM time zone
  responded_by UUID,
  responded_at TIMESTAMP,  -- ✅ SEM time zone
  response TEXT,
  response_data JSONB,
  status TEXT,
  confirmed_by UUID,
  confirmed_at TIMESTAMP,  -- ✅ SEM time zone
  cancelled_by UUID,
  cancelled_at TIMESTAMP,  -- ✅ SEM time zone
  cancel_reason TEXT,
  created_at TIMESTAMP,    -- ✅ SEM time zone
  updated_at TIMESTAMP     -- ✅ SEM time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Verificar acesso ao PAEE
  IF NOT user_can_view_paee(auth.uid(), p_paee_id) THEN
    RAISE EXCEPTION 'Acesso negado ao PAEE';
  END IF;

  RETURN QUERY
  SELECT 
    par.id,
    par.paee_id,
    par.requested_by,
    par.requested_at::timestamp,   -- ✅ Cast explícito
    par.responded_by,
    par.responded_at::timestamp,   -- ✅ Cast explícito
    par.response,
    par.response_data,
    par.status,
    par.confirmed_by,
    par.confirmed_at::timestamp,   -- ✅ Cast explícito
    par.cancelled_by,
    par.cancelled_at::timestamp,   -- ✅ Cast explícito
    par.cancel_reason,
    par.created_at::timestamp,     -- ✅ Cast explícito
    par.updated_at::timestamp      -- ✅ Cast explícito
  FROM paee_authorization_requests par
  WHERE par.paee_id = p_paee_id
  ORDER BY par.created_at DESC
  LIMIT 1;
END;
$$;

-- 2.3: Mesmo para history
DROP FUNCTION IF EXISTS public.get_paee_authorization_history_secure(UUID) CASCADE;

CREATE OR REPLACE FUNCTION public.get_paee_authorization_history_secure(p_paee_id UUID)
RETURNS TABLE (
  id UUID,
  paee_id UUID,
  authorized BOOLEAN,
  authorized_by UUID,
  authorization_date TIMESTAMP,  -- ✅ SEM time zone
  authorizer_type TEXT,
  authorizer_age_at_time INTEGER,
  authorizer_was_minor BOOLEAN,
  notes TEXT,
  created_at TIMESTAMP  -- ✅ SEM time zone
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NOT user_can_view_paee(auth.uid(), p_paee_id) THEN
    RAISE EXCEPTION 'Acesso negado ao PAEE';
  END IF;

  RETURN QUERY
  SELECT 
    pah.id,
    pah.paee_id,
    pah.authorized,
    pah.authorized_by,
    pah.authorization_date::timestamp,  -- ✅ Cast explícito
    pah.authorizer_type,
    pah.authorizer_age_at_time,
    pah.authorizer_was_minor,
    pah.notes,
    pah.created_at::timestamp  -- ✅ Cast explícito
  FROM paee_authorization_history pah
  WHERE pah.paee_id = p_paee_id
  ORDER BY pah.authorization_date DESC;
END;
$$;