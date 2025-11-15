-- ========================================
-- CORREÇÃO: Função is_administracao_geral_admin
-- ========================================

-- Corrigir a função para usar o parâmetro user_email corretamente
CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  )
$$;