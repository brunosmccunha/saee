-- ==========================================
-- CORREÇÃO COMPLETA: RLS PAEEs/PEIs + Tabela Demands
-- ==========================================

-- ===========================================
-- PARTE 0: CRIAR FUNÇÃO update_updated_at_column SE NÃO EXISTIR
-- ===========================================

CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = now();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER SET search_path = public;

-- ===========================================
-- PARTE 1: RECRIAR POLÍTICAS RLS DE PAEES
-- ===========================================

-- 1.1. Remover política SELECT antiga
DROP POLICY IF EXISTS unified_paees_access ON paees;
DROP POLICY IF EXISTS paees_select ON paees;

-- 1.2. Criar política SELECT otimizada para PAEEs
CREATE POLICY paees_select ON paees
FOR SELECT TO authenticated
USING (
  -- 1. System admin
  is_system_admin(auth.uid())
  OR
  -- 2. Admin do grupo (CLAI/Administradores)
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = paees.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  -- 3. Coordenador do curso onde o estudante está matriculado
  EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN courses c ON c.id = ub.course_id
    WHERE ub.user_id = paees.student_id
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND c.coordenador_id = auth.uid()
  )
  OR
  -- 4. Professor de alguma disciplina no curso onde o estudante está matriculado
  EXISTS (
    SELECT 1
    FROM user_bonds ub
    JOIN course_periods cp ON cp.course_id = ub.course_id
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE ub.user_id = paees.student_id
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
  OR
  -- 5. O próprio estudante
  student_id = auth.uid()
  OR
  -- 6. Responsável do estudante
  EXISTS (
    SELECT 1
    FROM users u
    WHERE u.id = paees.student_id
      AND u.responsible_id = auth.uid()
  )
);

-- ===========================================
-- PARTE 2: RECRIAR POLÍTICAS RLS DE PEIS
-- ===========================================

-- 2.1. Remover política SELECT antiga
DROP POLICY IF EXISTS peis_select ON peis;

-- 2.2. Criar política SELECT otimizada para PEIs
CREATE POLICY peis_select ON peis
FOR SELECT TO authenticated
USING (
  -- 1. System admin
  is_system_admin(auth.uid())
  OR
  -- 2. Admin do grupo (via PAEE)
  EXISTS (
    SELECT 1
    FROM paees pa
    JOIN user_profiles up ON up.user_id = auth.uid()
    JOIN profiles p ON p.id = up.profile_id
    WHERE pa.id = peis.paee_id
      AND p.group_id = pa.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  -- 3. Coordenador do curso
  EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.id = peis.course_id
      AND c.coordenador_id = auth.uid()
  )
  OR
  -- 4. Professor de disciplina no curso (via course_periods)
  EXISTS (
    SELECT 1
    FROM course_periods cp
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE cp.course_id = peis.course_id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
  OR
  -- 5. O próprio estudante (via PAEE)
  EXISTS (
    SELECT 1
    FROM paees pa
    WHERE pa.id = peis.paee_id
      AND pa.student_id = auth.uid()
  )
  OR
  -- 6. Responsável do estudante (via PAEE)
  EXISTS (
    SELECT 1
    FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = peis.paee_id
      AND u.responsible_id = auth.uid()
  )
);

-- ===========================================
-- PARTE 3: CRIAR TABELA DEMANDS
-- ===========================================

-- 3.1. Criar enum de status
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'demand_status') THEN
    CREATE TYPE demand_status AS ENUM ('Pendente', 'Em andamento', 'Concluída', 'Cancelada');
  END IF;
END $$;

-- 3.2. Criar enum de prioridade
DO $$ 
BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'demand_priority') THEN
    CREATE TYPE demand_priority AS ENUM ('Baixa', 'Média', 'Alta', 'Urgente');
  END IF;
END $$;

-- 3.3. Criar tabela de demandas
CREATE TABLE IF NOT EXISTS demands (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title text NOT NULL,
  description text,
  status demand_status NOT NULL DEFAULT 'Pendente',
  priority demand_priority NOT NULL DEFAULT 'Média',
  group_id uuid REFERENCES groups(id) ON DELETE CASCADE,
  created_by uuid REFERENCES users(id) ON DELETE SET NULL,
  assigned_to uuid REFERENCES users(id) ON DELETE SET NULL,
  paee_id uuid REFERENCES paees(id) ON DELETE CASCADE,
  pei_id uuid REFERENCES peis(id) ON DELETE CASCADE,
  due_date timestamptz,
  completed_at timestamptz,
  created_at timestamptz DEFAULT now(),
  updated_at timestamptz DEFAULT now()
);

-- 3.4. Criar índices
CREATE INDEX IF NOT EXISTS idx_demands_group_id ON demands(group_id);
CREATE INDEX IF NOT EXISTS idx_demands_created_by ON demands(created_by);
CREATE INDEX IF NOT EXISTS idx_demands_assigned_to ON demands(assigned_to);
CREATE INDEX IF NOT EXISTS idx_demands_paee_id ON demands(paee_id);
CREATE INDEX IF NOT EXISTS idx_demands_status ON demands(status);
CREATE INDEX IF NOT EXISTS idx_demands_due_date ON demands(due_date) WHERE status != 'Concluída';

-- 3.5. Habilitar RLS
ALTER TABLE demands ENABLE ROW LEVEL SECURITY;

-- 3.6. Criar política de SELECT
CREATE POLICY demands_select ON demands
FOR SELECT TO authenticated
USING (
  -- 1. System admin
  is_system_admin(auth.uid())
  OR
  -- 2. Admin do grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = demands.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  -- 3. Quem criou
  created_by = auth.uid()
  OR
  -- 4. Quem foi atribuído
  assigned_to = auth.uid()
  OR
  -- 5. Professor de disciplina relacionada ao PAEE/PEI
  EXISTS (
    SELECT 1
    FROM paees pa
    JOIN user_bonds ub ON ub.user_id = pa.student_id
    JOIN course_periods cp ON cp.course_id = ub.course_id
    JOIN course_disciplines cd ON cd.course_period_id = cp.id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE (demands.paee_id = pa.id OR demands.pei_id IN (SELECT id FROM peis WHERE paee_id = pa.id))
      AND ub.type = 'Estudante'
      AND ub.active = true
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
);

-- 3.7. Criar política de INSERT
CREATE POLICY demands_insert ON demands
FOR INSERT TO authenticated
WITH CHECK (
  is_system_admin(auth.uid())
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND (p.group_id = demands.group_id OR demands.group_id IS NULL)
      AND p.name IN ('Administradores', 'CLAI', 'Professores')
  )
);

-- 3.8. Criar política de UPDATE
CREATE POLICY demands_update ON demands
FOR UPDATE TO authenticated
USING (
  is_system_admin(auth.uid())
  OR created_by = auth.uid()
  OR assigned_to = auth.uid()
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = demands.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- 3.9. Criar política de DELETE
CREATE POLICY demands_delete ON demands
FOR DELETE TO authenticated
USING (
  is_system_admin(auth.uid())
  OR created_by = auth.uid()
  OR EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = demands.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
);

-- 3.10. Trigger para atualizar updated_at
DROP TRIGGER IF EXISTS update_demands_updated_at ON demands;
CREATE TRIGGER update_demands_updated_at
  BEFORE UPDATE ON demands
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

-- ===========================================
-- PARTE 4: COMENTÁRIOS E VERIFICAÇÕES
-- ===========================================

COMMENT ON TABLE demands IS 'Tabela de demandas relacionadas a PAEEs, PEIs e disciplinas';
COMMENT ON POLICY paees_select ON paees IS 'Professores veem PAEEs de estudantes matriculados em cursos onde lecionam';
COMMENT ON POLICY peis_select ON peis IS 'Professores veem PEIs vinculados aos PAEEs que têm acesso';

-- Verificação final
DO $$
BEGIN
  RAISE NOTICE '✅ Políticas RLS de PAEEs e PEIs otimizadas';
  RAISE NOTICE '✅ Tabela demands criada com RLS completo';
  RAISE NOTICE '✅ Professores agora têm acesso via user_disciplines';
END $$;