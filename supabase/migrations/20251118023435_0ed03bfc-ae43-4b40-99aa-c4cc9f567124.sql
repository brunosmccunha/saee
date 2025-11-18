-- =============================================
-- FIX: Simplificar política para facilitar debug
-- Testar se o problema é com auth.uid() ou com a lógica
-- =============================================

DROP POLICY IF EXISTS "unified_peis_insert" ON peis;

CREATE POLICY "unified_peis_insert" ON peis
FOR INSERT
WITH CHECK (
  -- Permitir TEMPORARIAMENTE para debug
  true
);

COMMENT ON POLICY "unified_peis_insert" ON peis IS 
'[TEMP DEBUG] Política temporária para identificar o problema.';