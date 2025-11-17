-- ROLLBACK FASE 4: Remover políticas duplicadas que quebraram o acesso

-- Remover política de PEIs
DROP POLICY IF EXISTS "Responsáveis podem ver PEIs dos filhos" ON peis;

-- Remover política de PEAs
DROP POLICY IF EXISTS "Responsáveis podem ver PEAs dos filhos" ON peas;

-- Remover política de RAIs
DROP POLICY IF EXISTS "Responsáveis podem ver RAIs dos filhos" ON rais;

-- Remover política de módulos PAEE
DROP POLICY IF EXISTS "Responsáveis podem ver módulos PAEE dos filhos" ON paee_modules;

COMMENT ON TABLE peis IS 'ROLLBACK: Removidas políticas duplicadas que conflitavam com unified_peis_access';
COMMENT ON TABLE peas IS 'ROLLBACK: Removidas políticas duplicadas que conflitavam com unified_peas_access';
COMMENT ON TABLE rais IS 'ROLLBACK: Removidas políticas duplicadas';
COMMENT ON TABLE paee_modules IS 'ROLLBACK: Removidas políticas duplicadas que conflitavam com unified_paee_modules_access';