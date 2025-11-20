-- ============================================
-- FASE 1: Índices críticos para otimizar queries de permissões
-- ============================================

-- Índice para buscar perfis de um usuário (otimiza get_user_permissions)
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_id 
  ON user_profiles(user_id);

-- Índice para buscar usuários de um perfil
CREATE INDEX IF NOT EXISTS idx_user_profiles_profile_id 
  ON user_profiles(profile_id);

-- Índice para buscar permissões de um perfil (otimiza get_user_permissions)
CREATE INDEX IF NOT EXISTS idx_permissions_profile_id 
  ON permissions(profile_id);

-- Índice parcial para busca rápida do grupo Administração Geral
CREATE INDEX IF NOT EXISTS idx_groups_administracao_geral 
  ON groups(name) 
  WHERE name = 'Administração Geral';

-- Índice composto para verificação rápida de admin
CREATE INDEX IF NOT EXISTS idx_user_profiles_composite 
  ON user_profiles(user_id, profile_id);

-- Índice para busca de perfis por group_id
CREATE INDEX IF NOT EXISTS idx_profiles_group_id 
  ON profiles(group_id);

-- ============================================
-- FASE 3: RPC consolidada para reduzir round-trips
-- ============================================

-- RPC que retorna TODAS as informações de permissões em uma única chamada
-- Reduz 3 RPCs separadas (is_system_admin, is_administracao_geral_admin, get_user_permissions)
-- em apenas 1 chamada ao banco
CREATE OR REPLACE FUNCTION get_all_user_permissions_data(user_email text)
RETURNS jsonb
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  user_id_var uuid;
  result jsonb;
BEGIN
  -- Buscar user_id do auth.users
  SELECT id INTO user_id_var
  FROM auth.users
  WHERE email = user_email;
  
  -- Se usuário não existe, retornar valores padrão
  IF user_id_var IS NULL THEN
    RETURN jsonb_build_object(
      'is_system_admin', false,
      'is_administracao_geral', false,
      'permissions', '[]'::jsonb
    );
  END IF;
  
  -- Verificar se é system admin (perfil "Administrador do Sistema")
  result := jsonb_build_object(
    'is_system_admin', 
    EXISTS (
      SELECT 1 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = user_id_var 
        AND p.name = 'Administrador do Sistema'
    )
  );
  
  -- Verificar se é da Administração Geral
  -- (grupo "Administração Geral" E perfil "Administradores" ou "CLAI")
  result := result || jsonb_build_object(
    'is_administracao_geral',
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = user_id_var
        AND g.name = 'Administração Geral'
        AND p.name IN ('Administradores', 'CLAI')
    )
  );
  
  -- Buscar todas as permissões distintas do usuário
  result := result || jsonb_build_object(
    'permissions',
    COALESCE(
      (SELECT jsonb_agg(DISTINCT perm.permission::text)
       FROM user_profiles up
       JOIN permissions perm ON perm.profile_id = up.profile_id
       WHERE up.user_id = user_id_var),
      '[]'::jsonb
    )
  );
  
  RETURN result;
END;
$$;