-- ========================================
-- LIMPEZA COMPLETA DE POLÍTICAS RLS DA TABELA PEIS
-- ========================================

-- Remover TODAS as políticas existentes (duplicadas e antigas)
DROP POLICY IF EXISTS "Criar PEI - Regras Completas" ON peis;
DROP POLICY IF EXISTS "Usuários autenticados podem criar PAEEs" ON peis;
DROP POLICY IF EXISTS "Usuários com permissão podem criar PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode ver todos os PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários autorizados podem ver PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários podem visualizar PEIs relevantes" ON peis;
DROP POLICY IF EXISTS "Coordenador, CLAI e Admins podem atualizar PEI" ON peis;
DROP POLICY IF EXISTS "Coordenadores podem atualizar seus PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenador pode deletar PEI" ON peis;
DROP POLICY IF EXISTS "Coordenadores podem deletar seus PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode deletar PEIs" ON peis;

-- ========================================
-- CRIAR APENAS 1 POLÍTICA DE CADA TIPO
-- ========================================

-- 1. INSERT (ÚNICA)
CREATE POLICY "Permitir criação de PEI com permissões"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  can_create_pei_v2(paee_id, course_id, auth.uid())
);

-- 2. SELECT (ÚNICA)
CREATE POLICY "Permitir visualização de PEIs autorizados"
ON peis
FOR SELECT
TO authenticated
USING (
  can_user_view_pei((auth.jwt() ->> 'email'::text), id)
);

-- 3. UPDATE (ÚNICA)
CREATE POLICY "Permitir atualização de PEI por coordenador ou admin"
ON peis
FOR UPDATE
TO authenticated
USING (
  coordinator_id IN (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR is_system_admin((auth.jwt() ->> 'email'::text))
)
WITH CHECK (
  coordinator_id IN (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR is_system_admin((auth.jwt() ->> 'email'::text))
);

-- 4. DELETE (ÚNICA)
CREATE POLICY "Permitir exclusão de PEI por coordenador ou admin"
ON peis
FOR DELETE
TO authenticated
USING (
  coordinator_id IN (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  OR is_system_admin((auth.jwt() ->> 'email'::text))
);