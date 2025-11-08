-- ========================================
-- DEBUG FINAL: DESABILITAR RLS TEMPORARIAMENTE NA TABELA PEIS
-- ========================================
-- Se funcionar, confirma que o problema é a política RLS
-- Esta é uma medida DIAGNÓSTICA, deve ser revertida!

-- Desabilitar RLS na tabela peis temporariamente
ALTER TABLE peis DISABLE ROW LEVEL SECURITY;

-- Nota: Isto é APENAS para diagnóstico
-- DEVE SER REVERTIDO após confirmar que o INSERT funciona