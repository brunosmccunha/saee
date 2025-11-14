-- ========================================
-- CORREÇÃO: Remover ambiguidade em get_peas_with_relations
-- ========================================

-- Dropar versão antiga com parâmetro UUID
DROP FUNCTION IF EXISTS public.get_peas_with_relations(uuid);

-- A versão sem parâmetros (otimizada FASE 3) já existe e permanece
COMMENT ON FUNCTION public.get_peas_with_relations() IS 'Versão otimizada FASE 3 - retorna todos os PEAs com relações completas. Ambiguidade resolvida.';