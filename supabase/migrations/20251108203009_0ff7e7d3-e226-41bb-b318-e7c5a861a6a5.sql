-- ========================================
-- DIAGNÓSTICO: DESABILITAR RLS TEMPORARIAMENTE
-- ========================================
-- IMPORTANTE: Esta é uma migração de TESTE DIAGNÓSTICO
-- Se a criação de PEI funcionar após isso, significa que o problema
-- é a validação de Foreign Keys + RLS
-- DEVE SER REVERTIDA após o teste!

-- Desabilitar RLS nas tabelas referenciadas por Foreign Keys
ALTER TABLE paees DISABLE ROW LEVEL SECURITY;
ALTER TABLE users DISABLE ROW LEVEL SECURITY;
ALTER TABLE user_bonds DISABLE ROW LEVEL SECURITY;
ALTER TABLE courses DISABLE ROW LEVEL SECURITY;
ALTER TABLE course_periods DISABLE ROW LEVEL SECURITY;

-- Nota: A tabela peis continua COM RLS ativo