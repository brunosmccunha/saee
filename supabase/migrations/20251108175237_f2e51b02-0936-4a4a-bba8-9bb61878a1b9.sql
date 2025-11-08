-- ============================================================================
-- MIGRAÇÃO: Separar política ALL em políticas específicas por operação
-- OBJETIVO: Resolver conflito RLS que impede Coordenadores/CLAI/Admins de criar PEIs
-- GARANTIA: Admin Global mantém 100% das permissões atuais
-- ============================================================================

-- ============================================================================
-- ROLLBACK COMPLETO (executar em caso de problemas)
-- ============================================================================
/*
-- 1. Remover as 4 políticas específicas criadas
DROP POLICY IF EXISTS "Admin Global pode ver todos os PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode criar PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Admin Global pode deletar PEIs" ON peis;

-- 2. Recriar a política ALL original
CREATE POLICY "Admin Global tem acesso total a peis"
ON peis
FOR ALL
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));
*/
-- ============================================================================

-- PASSO 1: Remover política genérica ALL (causa do conflito)
DROP POLICY IF EXISTS "Admin Global tem acesso total a peis" ON peis;

-- PASSO 2: Criar 4 políticas específicas para Admin Global
-- Estas 4 políticas juntas garantem exatamente o mesmo acesso que a política ALL anterior

-- 2.1 SELECT: Admin Global pode visualizar todos os PEIs
CREATE POLICY "Admin Global pode ver todos os PEIs"
ON peis
FOR SELECT
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)));

-- 2.2 INSERT: Admin Global pode criar PEIs (sem conflito com outras políticas)
CREATE POLICY "Admin Global pode criar PEIs"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

-- 2.3 UPDATE: Admin Global pode atualizar PEIs
CREATE POLICY "Admin Global pode atualizar PEIs"
ON peis
FOR UPDATE
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)))
WITH CHECK (is_system_admin((auth.jwt() ->> 'email'::text)));

-- 2.4 DELETE: Admin Global pode deletar PEIs
CREATE POLICY "Admin Global pode deletar PEIs"
ON peis
FOR DELETE
TO authenticated
USING (is_system_admin((auth.jwt() ->> 'email'::text)));

-- ============================================================================
-- VERIFICAÇÃO DE INTEGRIDADE
-- ============================================================================
-- Após esta migração:
-- ✅ Admin Global mantém 100% das permissões (SELECT, INSERT, UPDATE, DELETE)
-- ✅ Coordenadores podem criar PEIs (política INSERT não tem mais conflito)
-- ✅ CLAI pode criar PEIs (política INSERT não tem mais conflito)
-- ✅ Admins de grupo podem criar PEIs (política INSERT não tem mais conflito)
-- ✅ Rollback disponível (comentários acima)
-- ============================================================================