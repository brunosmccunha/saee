-- ====================================================================
-- CORREÇÃO: Permitir Administradores de qualquer grupo criar PEI
-- ====================================================================
-- Problema: Apenas "Administração Geral" consegue criar PEI
-- Solução: Adicionar regra para perfil "Administradores" de qualquer grupo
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
  -- Buscar email do usuário
  SELECT email INTO _user_email
  FROM auth.users
  WHERE id = _user_id;
  
  IF _user_email IS NULL THEN
    RETURN FALSE;
  END IF;

  -- Regra 1: Admin Global (Administração Geral)
  IF is_system_admin(_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Regra 2: Administradores de QUALQUER grupo (NOVA REGRA)
  IF EXISTS (
    SELECT 1 
    FROM public.users u
    JOIN public.user_profiles up ON up.user_id = u.id
    JOIN public.profiles p ON p.id = up.profile_id
    WHERE u.email = _user_email
      AND p.name = 'Administradores'
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Regra 3: Admin/CLAI do grupo do PAEE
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
  
  -- Regra 4: Coordenador do curso
  IF EXISTS (
    SELECT 1 
    FROM courses c
    JOIN public.users u ON u.email = _user_email
    WHERE c.id = _course_id
      AND c.coordenador_id = u.id
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;