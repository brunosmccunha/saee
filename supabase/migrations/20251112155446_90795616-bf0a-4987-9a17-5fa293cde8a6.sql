-- =====================================================
-- Correção: Remover políticas RLS duplicadas em rai_modules
-- Problema: Múltiplas políticas PERMISSIVE causam conflitos
-- Solução: Manter apenas uma política por operação
-- =====================================================

-- 1. Remover TODAS as políticas antigas
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem inserir módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_select_fast" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_insert_teachers_only" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_update_teachers_only" ON rai_modules;
DROP POLICY IF EXISTS "Docentes podem ver módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Docentes podem inserir módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Docentes podem atualizar módulos RAI" ON rai_modules;

-- 2. Criar políticas ÚNICAS e SIMPLES

-- SELECT: Admin global ou professor da disciplina
CREATE POLICY "rai_modules_select_policy"
ON rai_modules FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')) 
  OR user_is_rai_teacher((auth.jwt() ->> 'email'), rai_id)
);

-- INSERT: Apenas admin global ou professor da disciplina
CREATE POLICY "rai_modules_insert_policy"
ON rai_modules FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')) 
  OR user_is_rai_teacher((auth.jwt() ->> 'email'), rai_id)
);

-- UPDATE: Apenas admin global ou professor da disciplina
CREATE POLICY "rai_modules_update_policy"
ON rai_modules FOR UPDATE
USING (
  is_system_admin((auth.jwt() ->> 'email')) 
  OR user_is_rai_teacher((auth.jwt() ->> 'email'), rai_id)
);

-- 3. Garantir que RLS está habilitado
ALTER TABLE rai_modules ENABLE ROW LEVEL SECURITY;
ALTER TABLE rai_modules FORCE ROW LEVEL SECURITY;