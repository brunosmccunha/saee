-- ========================================
-- CORREÇÃO: Simplificar política RLS paees_insert_with_permission
-- Remove função intermediária que perde contexto auth
-- Usa auth.uid() diretamente na política
-- ========================================

-- Remover política atual que usa can_insert_paee
DROP POLICY IF EXISTS paees_insert_with_permission ON public.paees;

-- Criar política simplificada que funciona
CREATE POLICY paees_insert_with_permission ON public.paees
FOR INSERT
TO public
WITH CHECK (
  is_system_admin(auth.uid())
  OR
  user_is_group_admin(auth.uid(), group_id)
);

-- Remover função can_insert_paee (não será mais usada)
DROP FUNCTION IF EXISTS public.can_insert_paee(UUID);

-- ========================================
-- EXPLICAÇÃO:
-- auth.uid() funciona perfeitamente em políticas RLS diretas
-- As funções is_system_admin e user_is_group_admin são SECURITY DEFINER
-- Remove camada extra que causava perda do contexto de autenticação
-- ========================================