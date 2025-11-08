-- ====================================================================
-- CORREÇÃO DEFINITIVA: Usar auth.uid() em vez de auth.jwt() para RLS
-- ====================================================================

-- 1. Criar função que valida permissões usando user_id (mais confiável que email em RLS)
CREATE OR REPLACE FUNCTION can_create_pei_v2(
  _paee_id uuid,
  _course_id uuid,
  _user_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _user_email text;
BEGIN
  -- Buscar email do usuário pelo ID
  SELECT email INTO _user_email
  FROM users
  WHERE id = _user_id;
  
  -- Se usuário não existe, negar acesso
  IF _user_email IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Regra 1: Admin Global (Administração Geral)
  IF is_system_admin(_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Regra 2: Admin/CLAI do grupo do PAEE
  -- Podem criar PEI para qualquer aluno do grupo
  IF EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = _paee_id
      AND (
        is_group_admin(_user_email, pa.group_id)
        OR user_has_profile_in_group(_user_email, pa.group_id, 'CLAI')
      )
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Regra 3: Coordenador do curso específico
  -- Só podem criar PEI para alunos do curso que coordenam
  IF EXISTS (
    SELECT 1 FROM courses c
    JOIN users u ON u.id = c.coordenador_id
    WHERE c.id = _course_id
      AND u.email = _user_email
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- 2. Remover política existente
DROP POLICY IF EXISTS "Criar PEI - Regras Completas" ON peis;

-- 3. Criar política usando auth.uid() (mais confiável em INSERT do que auth.jwt())
CREATE POLICY "Criar PEI - Regras Completas"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  can_create_pei_v2(
    paee_id,
    course_id,
    auth.uid()
  )
);