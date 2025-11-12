-- =====================================================
-- SEGURANÇA: Adicionar search_path a funções sem proteção
-- =====================================================

-- 1. Adicionar search_path à função f_unaccent
CREATE OR REPLACE FUNCTION public.f_unaccent(text)
RETURNS text
LANGUAGE sql
IMMUTABLE PARALLEL SAFE STRICT
SET search_path = 'public'
AS $function$
  SELECT unaccent('unaccent', $1)
$function$;

COMMENT ON FUNCTION public.f_unaccent(text) IS 'Remove acentos de texto usando extensão unaccent. Protegido contra search path hijacking.';

-- 2. Adicionar search_path à função check_password_strength
CREATE OR REPLACE FUNCTION public.check_password_strength(password text)
RETURNS boolean
LANGUAGE plpgsql
SET search_path = 'public'
AS $function$
BEGIN
  -- Verifica se a senha tem pelo menos 8 caracteres
  IF LENGTH(password) < 8 THEN
    RETURN FALSE;
  END IF;
  
  -- Verifica se a senha tem pelo menos uma letra maiúscula
  IF password !~ '[A-Z]' THEN
    RETURN FALSE;
  END IF;
  
  -- Verifica se a senha tem pelo menos uma letra minúscula
  IF password !~ '[a-z]' THEN
    RETURN FALSE;
  END IF;
  
  -- Verifica se a senha tem pelo menos um número
  IF password !~ '[0-9]' THEN
    RETURN FALSE;
  END IF;
  
  -- Verifica se a senha tem pelo menos um caractere especial
  IF password !~ '[^A-Za-z0-9]' THEN
    RETURN FALSE;
  END IF;
  
  RETURN TRUE;
END;
$function$;

COMMENT ON FUNCTION public.check_password_strength(password text) IS 'Valida força da senha: mín 8 chars, maiúsculas, minúsculas, números e especiais. Protegido contra search path hijacking.';