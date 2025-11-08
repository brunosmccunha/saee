-- ========================================
-- POLÍTICAS RLS PARA TABELA PEIS
-- ========================================

-- 1. Remover todas as políticas existentes (limpeza)
DROP POLICY IF EXISTS "Usuários autenticados podem criar PAEEs" ON peis;
DROP POLICY IF EXISTS "Usuários com permissão podem criar PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários podem visualizar PEIs relevantes" ON peis;
DROP POLICY IF EXISTS "Coordenadores podem atualizar seus PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenadores podem deletar seus PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode deletar PEIs" ON peis;

-- 2. POLÍTICA DE INSERT
CREATE POLICY "Usuários com permissão podem criar PEIs"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  can_create_pei_v2(paee_id, course_id, auth.uid())
);

-- 3. POLÍTICA DE SELECT
CREATE POLICY "Usuários podem visualizar PEIs relevantes"
ON peis
FOR SELECT
TO authenticated
USING (
  can_user_view_pei((auth.jwt() ->> 'email'::text), id)
);

-- 4. POLÍTICA DE UPDATE
CREATE POLICY "Coordenadores podem atualizar seus PEIs"
ON peis
FOR UPDATE
TO authenticated
USING (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
  OR
  is_system_admin((auth.jwt() ->> 'email'::text))
)
WITH CHECK (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
  OR
  is_system_admin((auth.jwt() ->> 'email'::text))
);

-- 5. POLÍTICA DE DELETE
CREATE POLICY "Coordenadores podem deletar seus PEIs"
ON peis
FOR DELETE
TO authenticated
USING (
  coordinator_id IN (
    SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)
  )
  OR
  is_system_admin((auth.jwt() ->> 'email'::text))
);