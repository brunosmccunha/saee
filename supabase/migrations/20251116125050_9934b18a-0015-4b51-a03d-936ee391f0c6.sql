-- ========================================
-- CORREÇÃO DEFINITIVA: Função SECURITY DEFINER para INSERT
-- Garante que auth.uid() seja capturado corretamente
-- ========================================

-- 1. Criar função helper com SECURITY DEFINER
CREATE OR REPLACE FUNCTION public.can_insert_paee(p_group_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_current_user_id uuid;
  v_is_admin boolean;
  v_is_group_admin boolean;
BEGIN
  -- Capturar auth.uid() no contexto correto
  v_current_user_id := auth.uid();
  
  -- Log para debug
  RAISE LOG 'can_insert_paee: user_id=%, group_id=%', v_current_user_id, p_group_id;
  
  -- Se não há usuário autenticado, negar
  IF v_current_user_id IS NULL THEN
    RAISE LOG 'can_insert_paee: auth.uid() is NULL - DENIED';
    RETURN false;
  END IF;
  
  -- Verificar se é admin do sistema
  v_is_admin := is_system_admin(v_current_user_id);
  RAISE LOG 'can_insert_paee: is_system_admin=%', v_is_admin;
  
  IF v_is_admin THEN
    RETURN true;
  END IF;
  
  -- Verificar se é admin do grupo
  v_is_group_admin := user_is_group_admin(v_current_user_id, p_group_id);
  RAISE LOG 'can_insert_paee: user_is_group_admin=%', v_is_group_admin;
  
  RETURN v_is_group_admin;
END;
$$;

-- 2. Grant para authenticated
GRANT EXECUTE ON FUNCTION public.can_insert_paee(uuid) TO authenticated;

-- 3. Recriar política de INSERT usando a nova função
DROP POLICY IF EXISTS paees_insert_with_permission ON public.paees;

CREATE POLICY paees_insert_with_permission ON public.paees
FOR INSERT
TO public
WITH CHECK (can_insert_paee(group_id));

-- ========================================
-- DIAGNÓSTICO:
-- Esta função com SECURITY DEFINER garante que auth.uid()
-- seja capturado corretamente mesmo durante INSERT.
-- 
-- Os logs permitirão verificar:
-- - Se auth.uid() está NULL ou não
-- - Se is_system_admin retorna TRUE (Bruno)
-- - Se user_is_group_admin retorna TRUE (Alysson/Jacqueline)
-- ========================================