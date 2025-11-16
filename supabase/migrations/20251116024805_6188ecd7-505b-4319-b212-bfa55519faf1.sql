-- ========================================
-- SIMPLIFICAR INSERÇÃO DE PAEES
-- Usar DEFAULT auth.uid() e remover trigger conflitante
-- ========================================

-- 1. Adicionar DEFAULT na coluna created_by
ALTER TABLE public.paees 
  ALTER COLUMN created_by SET DEFAULT auth.uid();

-- 2. Atualizar política RLS para aceitar created_by NULL (será preenchido por DEFAULT)
DROP POLICY IF EXISTS paees_insert_with_permission ON public.paees;

CREATE POLICY paees_insert_with_permission ON public.paees
  FOR INSERT
  TO authenticated  
  WITH CHECK (
    -- Validar permissões
    public.user_has_insert_paee_permission(auth.uid(), group_id)
    -- E garantir que created_by é o usuário autenticado OU NULL (será preenchido por DEFAULT)
    AND (created_by = auth.uid() OR created_by IS NULL)
  );

-- 3. Remover trigger que causava conflito com RLS de UPDATE
DROP TRIGGER IF EXISTS validate_paee_insert_trigger ON public.paees;

-- 4. Remover função do trigger (não mais necessária)
DROP FUNCTION IF EXISTS public.validate_paee_insert();

-- Comentário explicativo
COMMENT ON POLICY paees_insert_with_permission ON public.paees IS 
'Valida permissões usando user_has_insert_paee_permission(). O campo created_by é preenchido automaticamente por DEFAULT auth.uid().';