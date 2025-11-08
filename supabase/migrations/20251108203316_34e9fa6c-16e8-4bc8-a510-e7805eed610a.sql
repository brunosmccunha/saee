-- ========================================
-- SOLUÇÃO DEFINITIVA: TRIGGER BEFORE INSERT
-- ========================================
-- Remove a política RLS complexa e move a validação de permissões
-- para um trigger BEFORE INSERT com SECURITY DEFINER

-- 1. Remover a política INSERT atual que usa can_create_pei_v2
DROP POLICY IF EXISTS "Permitir criação de PEI com permissões" ON peis;

-- 2. Criar política INSERT ultra-simples (apenas validar autenticação)
CREATE POLICY "Usuarios autenticados podem inserir PEI"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  paee_id IS NOT NULL 
  AND course_id IS NOT NULL
  AND coordinator_id IS NOT NULL
  AND created_by IS NOT NULL
);

-- 3. Criar função de validação com SECURITY DEFINER
CREATE OR REPLACE FUNCTION validate_pei_permissions()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_email text;
  _user_auth_id uuid;
  _has_permission boolean;
BEGIN
  -- Obter email do JWT diretamente
  _user_email := (auth.jwt() ->> 'email')::text;
  
  IF _user_email IS NULL THEN
    RAISE EXCEPTION 'Usuário não autenticado';
  END IF;

  -- Obter auth.users.id do email
  SELECT id INTO _user_auth_id
  FROM auth.users
  WHERE email = _user_email;

  IF _user_auth_id IS NULL THEN
    RAISE EXCEPTION 'Usuário não encontrado em auth.users';
  END IF;

  -- Chamar função de validação
  _has_permission := can_create_pei_v2(
    NEW.paee_id,
    NEW.course_id,
    _user_auth_id
  );

  IF NOT _has_permission THEN
    RAISE EXCEPTION 'Sem permissão para criar PEI para este PAEE e curso';
  END IF;

  RETURN NEW;
END;
$$;

-- 4. Criar trigger BEFORE INSERT
DROP TRIGGER IF EXISTS check_pei_permissions ON peis;

CREATE TRIGGER check_pei_permissions
BEFORE INSERT ON peis
FOR EACH ROW
EXECUTE FUNCTION validate_pei_permissions();