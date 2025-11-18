
-- =============================================
-- FIX CRÍTICO: Permitir auth durante validação de FK
-- O PostgreSQL valida FKs ANTES de aplicar policies INSERT
-- Precisamos permitir SELECT temporário para validação
-- =============================================

-- Adicionar policy SELECT permissiva para validação de FK
CREATE POLICY "allow_select_for_fk_validation" ON peis
FOR SELECT
TO authenticated
USING (true);

COMMENT ON POLICY "allow_select_for_fk_validation" ON peis IS 
'[TEMP] Permite SELECT durante validação de FK - investigar se necessário manter.';
