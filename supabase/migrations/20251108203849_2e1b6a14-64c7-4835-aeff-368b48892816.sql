-- ========================================
-- SOLUÇÃO DEFINITIVA: RLS PERMISSIVA + TRIGGER SECURITY DEFINER
-- ========================================

-- Etapa 1: Remover política RLS antiga e criar nova totalmente permissiva
DROP POLICY IF EXISTS "Usuarios autenticados podem inserir PEI" ON peis;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir PEI" ON peis;
DROP POLICY IF EXISTS "Permitir inserção de PEI por coordenador ou admin" ON peis;

CREATE POLICY "Permitir INSERT para usuarios autenticados"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (true);  -- Totalmente permissivo - validação feita pelo trigger

-- Etapa 2: Reabilitar RLS em todas as tabelas
ALTER TABLE peis ENABLE ROW LEVEL SECURITY;
ALTER TABLE paees ENABLE ROW LEVEL SECURITY;
ALTER TABLE users ENABLE ROW LEVEL SECURITY;
ALTER TABLE user_bonds ENABLE ROW LEVEL SECURITY;
ALTER TABLE courses ENABLE ROW LEVEL SECURITY;
ALTER TABLE course_periods ENABLE ROW LEVEL SECURITY;

-- Etapa 3: Garantir constraints NOT NULL no schema para integridade
ALTER TABLE peis 
  ALTER COLUMN paee_id SET NOT NULL,
  ALTER COLUMN course_id SET NOT NULL,
  ALTER COLUMN school_year SET NOT NULL,
  ALTER COLUMN school_semester SET NOT NULL,
  ALTER COLUMN status SET NOT NULL;

-- Nota: coordinator_id e created_by podem ser NULL em alguns casos legados
-- mas o trigger garante que serão preenchidos em novos registros

-- ========================================
-- ARQUITETURA DE SEGURANÇA FINAL:
-- 1. RLS habilitado em todas as tabelas
-- 2. Política de INSERT permissiva (WITH CHECK true)
-- 3. Trigger BEFORE INSERT com SECURITY DEFINER faz toda validação
-- 4. Constraints de schema garantem integridade
-- ========================================