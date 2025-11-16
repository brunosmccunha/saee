-- ========================================
-- CORREÇÃO DEFINITIVA: Função para verificar permissão de INSERT em PAEE
-- ========================================

-- 1. Criar função que recebe group_id como parâmetro
CREATE OR REPLACE FUNCTION can_insert_paee(check_group_id uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
STABLE
SET search_path = public
AS $$
BEGIN
  -- Admin do sistema pode inserir em qualquer grupo
  IF is_system_admin(auth.uid()) THEN
    RETURN true;
  END IF;

  -- Verificar se o usuário tem perfil CLAI ou Administradores no grupo
  RETURN EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = check_group_id
      AND p.name IN ('CLAI', 'Administradores')
  );
END;
$$;

-- 2. Recriar política de INSERT usando a função
DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

CREATE POLICY paees_insert_with_permission ON paees
FOR INSERT
TO public
WITH CHECK (
  can_insert_paee(group_id)  -- ✅ Passa o group_id sendo inserido como parâmetro
);