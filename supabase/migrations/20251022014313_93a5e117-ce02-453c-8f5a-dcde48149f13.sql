-- ============================================
-- REESTRUTURAÇÃO COMPLETA PAEE/PEI/PEA/RAI
-- Parte 2: Criar novas tabelas
-- ============================================

-- 1. CRIAR TABELA pei_disciplines
-- Tabela intermediária: disciplinas selecionadas no PEI que precisam de adaptação
CREATE TABLE IF NOT EXISTS pei_disciplines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pei_id uuid NOT NULL REFERENCES peis(id) ON DELETE CASCADE,
  discipline_id uuid NOT NULL REFERENCES disciplines(id) ON DELETE CASCADE,
  needs_adaptation boolean NOT NULL DEFAULT true,
  created_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id),
  UNIQUE(pei_id, discipline_id)
);

ALTER TABLE pei_disciplines ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Usuários do grupo podem ver disciplinas do PEI"
  ON pei_disciplines FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM peis p
      JOIN paees pa ON pa.id = p.paee_id
      WHERE p.id = pei_disciplines.pei_id
        AND (pa.group_id = get_user_group_id(auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Coordenadores podem gerenciar disciplinas do PEI"
  ON pei_disciplines FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM peis p
      WHERE p.id = pei_disciplines.pei_id
        AND (p.coordinator_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM peis p
      WHERE p.id = pei_disciplines.pei_id
        AND (p.coordinator_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

COMMENT ON TABLE pei_disciplines IS 'Disciplinas selecionadas no PEI que precisam de adaptação. Base para criação dos PEAs.';

-- 2. CRIAR TABELA peas
-- Plano de Ensino Adaptado - 1 por disciplina do PEI
CREATE TABLE IF NOT EXISTS peas (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pei_discipline_id uuid NOT NULL UNIQUE REFERENCES pei_disciplines(id) ON DELETE CASCADE,
  teacher_id uuid NOT NULL REFERENCES users(id),
  status text NOT NULL DEFAULT 'Em elaboração',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id)
);

CREATE TRIGGER update_peas_updated_at
  BEFORE UPDATE ON peas
  FOR EACH ROW
  EXECUTE FUNCTION update_paees_updated_at();

ALTER TABLE peas ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Docentes e membros do grupo podem ver PEAs"
  ON peas FOR SELECT
  USING (
    teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
    OR is_system_admin(auth.jwt() ->> 'email')
    OR EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN peis p ON p.id = pd.pei_id
      JOIN paees pa ON pa.id = p.paee_id
      WHERE pd.id = peas.pei_discipline_id
        AND pa.group_id = get_user_group_id(auth.jwt() ->> 'email')
    )
  );

CREATE POLICY "Sistema e docentes podem criar PEAs"
  ON peas FOR INSERT
  WITH CHECK (
    is_system_admin(auth.jwt() ->> 'email')
    OR teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
  );

CREATE POLICY "Docentes podem atualizar seus próprios PEAs"
  ON peas FOR UPDATE
  USING (
    teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
    OR is_system_admin(auth.jwt() ->> 'email')
  );

COMMENT ON TABLE peas IS 'PEA - Plano de Ensino Adaptado. Um por disciplina selecionada no PEI. Preenchido pelo docente da disciplina.';

-- 3. CRIAR TABELA pea_modules
-- Módulo único do PEA (apenas 1 módulo por PEA)
CREATE TABLE IF NOT EXISTS pea_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pea_id uuid NOT NULL REFERENCES peas(id) ON DELETE CASCADE,
  module_number integer NOT NULL DEFAULT 1,
  module_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed boolean NOT NULL DEFAULT false,
  last_updated_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(pea_id, module_number),
  CHECK(module_number = 1)
);

CREATE TRIGGER update_pea_modules_updated_at
  BEFORE UPDATE ON pea_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_paees_updated_at();

ALTER TABLE pea_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Docentes podem gerenciar módulos dos seus PEAs"
  ON pea_modules FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM peas
      WHERE peas.id = pea_modules.pea_id
        AND (peas.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM peas
      WHERE peas.id = pea_modules.pea_id
        AND (peas.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

COMMENT ON TABLE pea_modules IS 'Módulo único do PEA. Contém os campos do plano de ensino adaptado.';

-- 4. CRIAR TABELA rais
-- Relatório de Acompanhamento Individualizado - 1 único por PEA
CREATE TABLE IF NOT EXISTS rais (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  pea_id uuid NOT NULL UNIQUE REFERENCES peas(id) ON DELETE CASCADE,
  status text NOT NULL DEFAULT 'Em elaboração',
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  created_by uuid REFERENCES users(id)
);

CREATE TRIGGER update_rais_updated_at
  BEFORE UPDATE ON rais
  FOR EACH ROW
  EXECUTE FUNCTION update_paees_updated_at();

ALTER TABLE rais ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Docentes e membros do grupo podem ver RAIs"
  ON rais FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM peas
      WHERE peas.id = rais.pea_id
        AND (peas.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
    OR EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = rais.pea_id
        AND pa.group_id = get_user_group_id(auth.jwt() ->> 'email')
    )
  );

CREATE POLICY "Docentes podem criar RAIs para seus PEAs"
  ON rais FOR INSERT
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM peas
      WHERE peas.id = rais.pea_id
        AND (peas.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

CREATE POLICY "Docentes podem atualizar seus RAIs"
  ON rais FOR UPDATE
  USING (
    EXISTS (
      SELECT 1 FROM peas
      WHERE peas.id = rais.pea_id
        AND (peas.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

COMMENT ON TABLE rais IS 'RAI - Relatório de Acompanhamento Individualizado. Um único por PEA. Preenchido pelo docente.';

-- 5. CRIAR TABELA rai_modules
-- Módulo único do RAI (apenas 1 módulo por RAI)
CREATE TABLE IF NOT EXISTS rai_modules (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  rai_id uuid NOT NULL REFERENCES rais(id) ON DELETE CASCADE,
  module_number integer NOT NULL DEFAULT 1,
  module_data jsonb NOT NULL DEFAULT '{}'::jsonb,
  completed boolean NOT NULL DEFAULT false,
  last_updated_by uuid REFERENCES users(id),
  created_at timestamptz NOT NULL DEFAULT now(),
  updated_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE(rai_id, module_number),
  CHECK(module_number = 1)
);

CREATE TRIGGER update_rai_modules_updated_at
  BEFORE UPDATE ON rai_modules
  FOR EACH ROW
  EXECUTE FUNCTION update_paees_updated_at();

ALTER TABLE rai_modules ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Docentes podem gerenciar módulos dos seus RAIs"
  ON rai_modules FOR ALL
  USING (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      WHERE r.id = rai_modules.rai_id
        AND (p.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      WHERE r.id = rai_modules.rai_id
        AND (p.teacher_id = (SELECT id FROM users WHERE email = auth.jwt() ->> 'email')
             OR is_system_admin(auth.jwt() ->> 'email'))
    )
  );

COMMENT ON TABLE rai_modules IS 'Módulo único do RAI. Contém os campos do relatório de acompanhamento.';