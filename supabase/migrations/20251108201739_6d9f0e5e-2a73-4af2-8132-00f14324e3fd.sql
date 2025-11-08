-- Remove política de INSERT antiga que não funciona
DROP POLICY IF EXISTS "Usuários autenticados podem criar PAEEs" ON peis;

-- Cria nova política de INSERT usando can_create_pei_v2
CREATE POLICY "Usuários com permissão podem criar PEIs"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  can_create_pei_v2(
    paee_id,      -- Valor do INSERT
    course_id,    -- Valor do INSERT
    auth.uid()    -- ID do usuário autenticado
  )
);