-- Corrigir Security Definer View: users_pending_activation
-- Problema: View estava usando SECURITY DEFINER (padrão), permitindo acesso não filtrado por grupo

-- Remover view insegura
DROP VIEW IF EXISTS public.users_pending_activation CASCADE;

-- Recriar com SECURITY INVOKER e filtros de acesso baseados em grupo
CREATE VIEW public.users_pending_activation
WITH (security_invoker = true)
AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.created_at
FROM users u
WHERE u.force_password_change = true
  -- Aplicar controle de acesso: apenas admins globais ou admins do mesmo grupo
  AND (
    -- Admins globais veem todos os usuários pendentes
    is_system_admin((auth.jwt() ->> 'email'::text))
    OR
    -- Admins de grupo veem apenas usuários do seu grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up_target
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      JOIN user_profiles up_viewer ON up_viewer.user_id = auth.uid()
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      WHERE up_target.user_id = u.id
        AND p_target.group_id = p_viewer.group_id
        AND p_viewer.name = 'Administradores'
    )
  );

-- Garantir que apenas usuários autenticados podem acessar
GRANT SELECT ON public.users_pending_activation TO authenticated;

-- Documentar segurança da view
COMMENT ON VIEW public.users_pending_activation IS 
  'View segura com SECURITY INVOKER. Acesso restrito por grupo.';