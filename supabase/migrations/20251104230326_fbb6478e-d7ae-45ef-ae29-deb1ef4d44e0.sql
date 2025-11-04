-- PASSO 1: SIMPLIFICAR POLÍTICA RLS (CRÍTICO)
-- Remover política problemática que usa auth.role()
DROP POLICY IF EXISTS "Allow authenticated users to read RAIs - Simple" ON rais;

-- Criar política ULTRA-SIMPLES usando apenas auth.uid()
-- Isso evita erro 500 causado por auth.role()
CREATE POLICY "rais_select_authenticated"
ON rais FOR SELECT
TO authenticated
USING (auth.uid() IS NOT NULL);

-- Comentário: Esta política permite que qualquer usuário autenticado leia RAIs
-- É temporária e pode ser refinada depois com regras de acesso mais específicas