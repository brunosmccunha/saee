-- =============================================
-- FASE 1: CORREÇÃO CRÍTICA - Exposed Auth Users
-- =============================================
-- Problema: Views públicas estão fazendo SELECT direto em auth.users
-- Solução: Criar função SECURITY DEFINER segura para obter email do usuário

-- 1. Criar função segura para obter email do usuário atual
CREATE OR REPLACE FUNCTION public.get_current_user_email()
RETURNS text
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT email::text
  FROM auth.users
  WHERE id = auth.uid();
$$;

-- 2. Recriar view_active_students sem acesso direto a auth.users
CREATE OR REPLACE VIEW public.view_active_students AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.birth_date
FROM users u
WHERE u.type = 'Estudante'
  AND (
    u.id = auth.uid()
    OR is_administracao_geral_admin(get_current_user_email())
    OR EXISTS (
      SELECT 1
      FROM user_bonds ub
      JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = u.id 
        AND c.coordenador_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- 3. Recriar view_active_teachers sem acesso direto a auth.users
CREATE OR REPLACE VIEW public.view_active_teachers AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type
FROM users u
WHERE u.type = 'Docente'
  AND (
    is_administracao_geral_admin(get_current_user_email())
    OR EXISTS (
      SELECT 1
      FROM user_bonds ub
      JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = u.id 
        AND c.coordenador_id = auth.uid()
    )
    OR EXISTS (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- 4. Recriar view_responsibles sem acesso direto a auth.users
CREATE OR REPLACE VIEW public.view_responsibles AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type
FROM users u
WHERE u.type = 'Responsável'
  AND (
    u.id = auth.uid()
    OR is_administracao_geral_admin(get_current_user_email())
    OR EXISTS (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name IN ('Administrador', 'Administradores', 'CLAI')
        AND p_viewer.group_id = p_target.group_id
    )
  );

COMMENT ON FUNCTION public.get_current_user_email() IS 
'Função SECURITY DEFINER segura para obter email do usuário atual. '
'Usada para substituir subconsultas diretas a auth.users em views públicas. '
'SET search_path = public garante segurança contra ataques de path hijacking.';
