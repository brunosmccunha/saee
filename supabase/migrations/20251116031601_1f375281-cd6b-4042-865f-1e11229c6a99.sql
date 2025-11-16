-- Correção definitiva da política RLS de INSERT em paees
-- Remove condição redundante de created_by que causava race condition

DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

CREATE POLICY paees_insert_with_permission ON paees
FOR INSERT
TO authenticated  
WITH CHECK (
  -- Valida apenas se o usuário tem permissão de inserir PAEE no grupo
  -- O campo created_by é preenchido automaticamente por DEFAULT auth.uid()
  public.user_has_insert_paee_permission(auth.uid(), group_id)
);

COMMENT ON POLICY paees_insert_with_permission ON public.paees IS 
'Valida permissões de grupo para inserção. O campo created_by é automaticamente preenchido por DEFAULT auth.uid().';