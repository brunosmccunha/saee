-- ========================================
-- FUNÇÃO DE DIAGNÓSTICO: Test PAEE Insert Permission
-- Objetivo: Simular verificação RLS e retornar detalhes para debug
-- ========================================

CREATE OR REPLACE FUNCTION test_paee_insert_permission(
  _user_id uuid,
  _group_id uuid
)
RETURNS TABLE (
  auth_uid_in_context boolean,
  is_system_admin_result boolean,
  has_profile_in_group boolean,
  can_insert_final boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT
    -- 1. Verificar se auth.uid() está setado
    (auth.uid() IS NOT NULL) AS auth_uid_in_context,
    
    -- 2. Verificar se é admin do sistema
    is_system_admin(_user_id) AS is_system_admin_result,
    
    -- 3. Verificar se tem perfil CLAI/Administradores no grupo
    EXISTS (
      SELECT 1 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = _user_id
        AND p.group_id = _group_id
        AND p.name IN ('CLAI', 'Administradores')
    ) AS has_profile_in_group,
    
    -- 4. Resultado final (OR lógico das condições)
    (
      is_system_admin(_user_id)
      OR EXISTS (
        SELECT 1 
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = _user_id
          AND p.group_id = _group_id
          AND p.name IN ('CLAI', 'Administradores')
      )
    ) AS can_insert_final;
END;
$$;

-- Adicionar comentário
COMMENT ON FUNCTION test_paee_insert_permission IS 
'Função de diagnóstico que simula a política RLS de INSERT em paees. 
Retorna detalhes sobre cada condição verificada para debug de problemas de permissão.';