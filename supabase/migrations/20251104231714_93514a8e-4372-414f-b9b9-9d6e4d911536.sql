-- FASE 1: Remover políticas RLS problemáticas da tabela rais
DROP POLICY IF EXISTS "Estudante pode ver seus RAIs" ON rais;
DROP POLICY IF EXISTS "CLAI pode ver RAIs do grupo" ON rais;
DROP POLICY IF EXISTS "CLAI e Admins podem gerenciar RAIs do grupo" ON rais;

-- Criar políticas simples para INSERT, UPDATE e DELETE (com IF NOT EXISTS via DROP primeiro)
DROP POLICY IF EXISTS "rais_insert_authenticated" ON rais;
CREATE POLICY "rais_insert_authenticated" 
ON rais FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "rais_update_authenticated" ON rais;
CREATE POLICY "rais_update_authenticated" 
ON rais FOR UPDATE 
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "rais_delete_authenticated" ON rais;
CREATE POLICY "rais_delete_authenticated" 
ON rais FOR DELETE 
TO authenticated
USING (auth.uid() IS NOT NULL);

-- FASE 2: Simplificar políticas RLS da tabela peas
DROP POLICY IF EXISTS "Estudante pode ver seus PEAs" ON peas;
DROP POLICY IF EXISTS "CLAI pode ver PEAs do grupo" ON peas;
DROP POLICY IF EXISTS "CLAI e Admins podem gerenciar PEAs do grupo" ON peas;
DROP POLICY IF EXISTS "Docentes podem ver PEAs das suas disciplinas" ON peas;
DROP POLICY IF EXISTS "Docentes podem atualizar PEAs das suas disciplinas" ON peas;
DROP POLICY IF EXISTS "Docentes podem criar PEAs nas suas disciplinas" ON peas;

-- Criar políticas simples para peas
DROP POLICY IF EXISTS "peas_select_authenticated" ON peas;
CREATE POLICY "peas_select_authenticated" 
ON peas FOR SELECT 
TO authenticated
USING (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "peas_insert_authenticated" ON peas;
CREATE POLICY "peas_insert_authenticated" 
ON peas FOR INSERT 
TO authenticated
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "peas_update_authenticated" ON peas;
CREATE POLICY "peas_update_authenticated" 
ON peas FOR UPDATE 
TO authenticated
USING (auth.uid() IS NOT NULL)
WITH CHECK (auth.uid() IS NOT NULL);

DROP POLICY IF EXISTS "peas_delete_authenticated" ON peas;
CREATE POLICY "peas_delete_authenticated" 
ON peas FOR DELETE 
TO authenticated
USING (auth.uid() IS NOT NULL);