-- ========================================
-- CORREÇÃO DE GRANTS NA TABELA PAEES
-- Objetivo: Conceder permissões de INSERT, SELECT, UPDATE, DELETE para authenticated
-- Problema: authenticated não tinha permissão de INSERT, bloqueando antes do RLS
-- ========================================

-- ETAPA 1: Conceder permissão de INSERT para authenticated
GRANT INSERT ON paees TO authenticated;

-- ETAPA 2: Conceder também SELECT, UPDATE, DELETE para completude
GRANT SELECT, UPDATE, DELETE ON paees TO authenticated;

-- ETAPA 3: Verificar que os GRANTs foram aplicados (apenas para log/debug)
-- Isso será executado mas não retorna resultado visível na migration
DO $$
DECLARE
  v_grants_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO v_grants_count
  FROM information_schema.table_privileges
  WHERE table_name = 'paees'
    AND table_schema = 'public'
    AND grantee = 'authenticated';
  
  RAISE NOTICE 'GRANTs aplicados para authenticated em paees: % permissões', v_grants_count;
END $$;

-- Comentário sobre a correção
COMMENT ON TABLE paees IS 
'Tabela de PAEEs com GRANTs corrigidos: authenticated tem INSERT, SELECT, UPDATE, DELETE. RLS controla acesso granular por grupo e perfil.';