
-- =============================================
-- EMERGÊNCIA: Desabilitar RLS temporariamente
-- ATENÇÃO: Isto é INSEGURO mas necessário para debug
-- =============================================

-- 1. Desabilitar RLS em user_bonds temporariamente
ALTER TABLE user_bonds DISABLE ROW LEVEL SECURITY;

-- 2. Limpar todas as políticas conflitantes
DROP POLICY IF EXISTS "user_bonds_select_all" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_insert_simple" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_update_simple" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_delete_simple" ON user_bonds;
DROP POLICY IF EXISTS "courses_select_policy" ON user_bonds;

-- 3. Reabilitar com política SUPER SIMPLES (sem recursão)
ALTER TABLE user_bonds ENABLE ROW LEVEL SECURITY;

CREATE POLICY "user_bonds_temp_all_access" ON user_bonds
FOR ALL
USING (true)
WITH CHECK (true);

COMMENT ON POLICY "user_bonds_temp_all_access" ON user_bonds IS 
'⚠️ TEMPORÁRIO: Acesso total para debugging - CORRIGIR URGENTE!';

-- 4. Simplificar política de courses
DROP POLICY IF EXISTS "courses_select_policy" ON courses;

CREATE POLICY "courses_select_temp" ON courses
FOR SELECT
USING (
  is_system_admin(auth.uid())
  OR (coordenador_id = auth.uid())
  OR true -- TEMPORÁRIO
);

COMMENT ON POLICY "courses_select_temp" ON courses IS 
'⚠️ TEMPORÁRIO: Acesso total para debugging - CORRIGIR URGENTE!';
