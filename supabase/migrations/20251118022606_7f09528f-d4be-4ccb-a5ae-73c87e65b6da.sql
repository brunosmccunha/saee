-- =============================================
-- FIX DEFINITIVO: Problema estava na política SELECT, não INSERT
-- Durante INSERT, PostgreSQL verifica SELECT também
-- user_can_access_pei(id) falha porque id não existe ainda
-- =============================================

DROP POLICY IF EXISTS "unified_peis_access" ON peis;

CREATE POLICY "unified_peis_access" ON peis
FOR SELECT
USING (
  -- Durante INSERT (id NULL), permitir que validações ocorram
  id IS NULL
  OR
  -- Para registros existentes, usar validação normal
  user_can_access_pei(id)
);

COMMENT ON POLICY "unified_peis_access" ON peis IS 
'[FIX CRÍTICO] Permite SELECT durante INSERT (quando id é NULL) para que WITH CHECK funcione.
Para registros existentes, valida acesso via user_can_access_pei().';