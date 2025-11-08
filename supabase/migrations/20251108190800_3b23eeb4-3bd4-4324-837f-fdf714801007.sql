-- ====================================================================
-- CORREÇÃO DEFINITIVA: Buscar email de auth.users (não public.users)
-- ====================================================================
-- Problema: can_create_pei_v2 estava buscando email em public.users,
-- mas auth.uid() retorna ID de auth.users. Os IDs não batem!
-- Solução: Buscar email diretamente de auth.users
-- ====================================================================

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
  -- CORREÇÃO: Buscar email de auth.users (fonte correta para auth.uid())
  SELECT email INTO _user_email
  FROM auth.users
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