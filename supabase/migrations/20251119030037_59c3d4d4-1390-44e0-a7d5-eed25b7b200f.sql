-- ========================================
-- FASE 1: Criar função auxiliar para verificar acesso a dados sensíveis
-- ========================================

-- Função para verificar se usuário pode ver dados sensíveis de outro usuário
CREATE OR REPLACE FUNCTION user_can_view_sensitive_data(target_user_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_viewer_id UUID := auth.uid();
BEGIN
  IF v_viewer_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Próprio usuário pode ver seus dados
  IF v_viewer_id = target_user_id THEN
    RETURN TRUE;
  END IF;
  
  -- Admin sistema pode ver tudo
  IF is_system_admin(v_viewer_id) THEN
    RETURN TRUE;
  END IF;
  
  -- Responsável pode ver dados do menor
  IF EXISTS (
    SELECT 1 FROM users WHERE id = target_user_id AND responsible_id = v_viewer_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Admins/CLAI/Coordenadores do mesmo grupo podem ver
  IF EXISTS (
    SELECT 1
    FROM user_profiles up_viewer
    JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
    JOIN user_profiles up_target ON up_target.user_id = target_user_id
    JOIN profiles p_target ON p_target.id = up_target.profile_id
    WHERE up_viewer.user_id = v_viewer_id
      AND p_viewer.group_id = p_target.group_id
      AND p_viewer.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;

COMMENT ON FUNCTION user_can_view_sensitive_data(UUID) IS 
'Verifica se usuário pode acessar dados sensíveis (email, birth_date, identifier) de outro usuário';