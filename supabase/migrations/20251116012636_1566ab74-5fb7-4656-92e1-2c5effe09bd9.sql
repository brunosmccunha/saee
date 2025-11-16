-- ========================================
-- CORREÇÃO DA POLÍTICA RLS DE INSERT EM PAEES
-- Objetivo: Permitir que CLAI insira PAEEs passando group_id como parâmetro explícito
-- ========================================

-- ETAPA 1: Criar função helper para validar permissão de inserção
CREATE OR REPLACE FUNCTION user_has_insert_paee_permission(_user_id uuid, _group_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  -- Retorna TRUE se:
  -- 1. Usuário é admin do sistema, OU
  -- 2. Usuário tem perfil CLAI ou Administradores no grupo especificado
  SELECT 
    is_system_admin(_user_id)
    OR EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = _user_id
        AND p.group_id = _group_id
        AND p.name IN ('CLAI', 'Administradores')
    );
$$;

COMMENT ON FUNCTION user_has_insert_paee_permission(uuid, uuid) IS 
'Valida se usuário pode inserir PAEE no grupo especificado. Recebe group_id como parâmetro explícito para evitar problemas com WITH CHECK.';

-- ETAPA 2: Dropar política problemática e criar nova
DROP POLICY IF EXISTS "paees_insert_unified" ON paees;

CREATE POLICY "paees_insert_with_explicit_validation" ON paees
FOR INSERT 
TO authenticated
WITH CHECK (
  user_has_insert_paee_permission(auth.uid(), group_id)
);

COMMENT ON POLICY "paees_insert_with_explicit_validation" ON paees IS 
'Política de INSERT otimizada: valida permissão usando group_id como parâmetro explícito para evitar referência a paees.group_id durante WITH CHECK';

-- ETAPA 3: Adicionar índices para performance
CREATE INDEX IF NOT EXISTS idx_user_profiles_user_profile 
ON user_profiles(user_id, profile_id);

CREATE INDEX IF NOT EXISTS idx_profiles_group_name 
ON profiles(group_id, name);

-- Comentários sobre os índices
COMMENT ON INDEX idx_user_profiles_user_profile IS 
'Otimiza consultas de verificação de perfil do usuário';

COMMENT ON INDEX idx_profiles_group_name IS 
'Otimiza consultas de verificação de perfil por grupo e nome';