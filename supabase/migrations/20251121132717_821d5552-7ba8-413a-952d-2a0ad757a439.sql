-- ========================================
-- CORREÇÃO CRÍTICA: RLS/ROLES PARA BRUNO
-- ========================================

-- 1. Garantir que system_admin existe na enum (idempotente)
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type t JOIN pg_enum e ON t.oid = e.enumtypid WHERE t.typname = 'app_role' AND e.enumlabel = 'system_admin') THEN
    ALTER TYPE public.app_role ADD VALUE 'system_admin';
  END IF;
END $$;

-- 2. Dar papel system_admin para Bruno
INSERT INTO public.user_roles (user_id, role)
SELECT au.id, 'system_admin'::public.app_role
FROM auth.users au
WHERE au.email = 'brunosmccunha@gmail.com'
ON CONFLICT (user_id, role) DO NOTHING;

-- 3. Atualizar cache se for materialized view
DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM pg_matviews 
    WHERE schemaname = 'public' 
    AND matviewname = 'user_roles_cache'
  ) THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY public.user_roles_cache;
  END IF;
END $$;

-- 4. Corrigir função is_administracao_geral_admin para usar has_role
CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO public
AS $$
  SELECT COALESCE(
    public.has_role(au.id, 'system_admin'::public.app_role),
    false
  )
  FROM auth.users au
  WHERE au.email = user_email
$$;

-- 5. Verificar resultado
DO $$
DECLARE
  v_has_role boolean;
BEGIN
  SELECT public.is_administracao_geral_admin('brunosmccunha@gmail.com') INTO v_has_role;
  RAISE NOTICE 'Bruno tem system_admin: %', v_has_role;
END $$;