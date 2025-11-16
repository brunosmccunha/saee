-- Expandir lógica de permissão diretamente na política RLS
-- Evita problemas de contexto com SECURITY DEFINER functions

DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

CREATE POLICY paees_insert_with_permission ON paees
FOR INSERT
TO authenticated  
WITH CHECK (
  -- Admin do sistema pode inserir
  is_system_admin(auth.uid())
  OR
  -- Usuário tem perfil CLAI ou Administradores no grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = paees.group_id
      AND p.name IN ('CLAI', 'Administradores')
  )
);

COMMENT ON POLICY paees_insert_with_permission ON public.paees IS 
'Permite inserção de PAEEs por admins do sistema ou usuários com perfil CLAI/Administradores no grupo. Lógica expandida inline para evitar problemas de contexto.';