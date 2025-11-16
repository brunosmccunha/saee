-- ========================================
-- CORRIGIR POLÍTICA RLS DE INSERT EM PAEES
-- Substituir política que só verifica email por uma que valida permissões
-- ========================================

-- Remover política antiga que não valida permissões
DROP POLICY IF EXISTS paees_insert_authenticated_only ON public.paees;

-- Criar nova política que VALIDA PERMISSÕES corretamente
CREATE POLICY paees_insert_with_permission ON public.paees
  FOR INSERT
  TO authenticated
  WITH CHECK (
    -- Validar permissões usando a mesma lógica do trigger
    public.user_has_insert_paee_permission(
      auth.uid(),
      group_id
    )
  );

-- Comentário explicativo
COMMENT ON POLICY paees_insert_with_permission ON public.paees IS 
'Valida permissões de inserção usando user_has_insert_paee_permission(). O trigger validate_paee_insert_trigger ainda executará para definir created_by automaticamente.';