-- ============================================================================
-- CORREÇÃO DEFINITIVA: Eliminar recursão infinita em RLS
-- ============================================================================

-- 1. SIMPLIFICAR get_own_user_profile_complete (remover chamada recursiva)
-- ============================================================================

CREATE OR REPLACE FUNCTION public.get_own_user_profile_complete()
RETURNS TABLE(
  id uuid,
  email text,
  name text,
  type text,
  identifier text,
  force_password_change boolean,
  created_at timestamp with time zone,
  birth_date date,
  responsible_id uuid
)
LANGUAGE plpgsql
STABLE
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID := auth.uid();
BEGIN
  IF v_user_id IS NULL THEN
    RETURN;
  END IF;
  
  -- ✅ CORREÇÃO: Retornar DIRETO birth_date e responsible_id
  -- É o PRÓPRIO usuário vendo seus dados, não precisa de verificação adicional
  RETURN QUERY
  SELECT 
    u.id,
    u.email,
    u.name,
    u.type,
    u.identifier,
    COALESCE(u.force_password_change, FALSE) as force_password_change,
    u.created_at,
    u.birth_date,
    u.responsible_id
  FROM users u
  WHERE u.id = v_user_id;
END;
$$;


-- 2. SIMPLIFICAR DRASTICAMENTE AS POLICIES DE users
-- ============================================================================

-- Remover policy complexa que causa recursão
DROP POLICY IF EXISTS users_select ON public.users;

-- Criar policies minimalistas

-- Policy 1: Ver próprio registro
CREATE POLICY users_view_own 
ON public.users
FOR SELECT
USING (id = auth.uid());

-- Policy 2: Admin geral vê todos
CREATE POLICY users_admin_view_all 
ON public.users
FOR SELECT
USING (is_administracao_geral_admin(auth.uid()));

-- Policy 3: Responsável vê menores sob sua guarda
-- (manter a que já existe: users_view_minors_by_guardian)

-- Nota: Manter as policies de INSERT/UPDATE/DELETE que já estão corretas:
-- - admins_geral_insert_users
-- - admins_geral_update_users  
-- - admins_geral_delete_users
-- - require_authentication (RESTRICTIVE)


-- 3. CORRIGIR POLICY DE user_disciplines (remover SELECT de email)
-- ============================================================================

DROP POLICY IF EXISTS admins_geral_view_all_user_disciplines ON public.user_disciplines;

CREATE POLICY admins_geral_view_all_user_disciplines
ON public.user_disciplines
FOR SELECT
USING (is_administracao_geral_admin(auth.uid()));


-- 4. COMENTÁRIOS SOBRE PRÓXIMOS PASSOS
-- ============================================================================

-- Se no futuro for necessário:
-- - "Coordenador vê estudantes de seus cursos"
-- - "Admin de grupo vê usuários do grupo"
-- 
-- CRIAR VIEWS com SECURITY DEFINER em vez de adicionar na policy de users:
--
-- CREATE VIEW users_for_coordinators WITH (security_invoker=false) AS
-- SELECT u.* FROM users u
-- JOIN user_bonds ub ON ub.user_id = u.id
-- JOIN courses c ON c.id = ub.course_id
-- WHERE c.coordenador_id = auth.uid();
--
-- Isso evita recursão pois a view não aciona RLS de users.