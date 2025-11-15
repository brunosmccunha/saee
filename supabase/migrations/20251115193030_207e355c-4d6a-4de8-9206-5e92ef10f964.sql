-- ============================================================================
-- MIGRAÇÃO: Corrigir Acesso Completo do Perfil CLAI
-- ============================================================================
-- Adiciona permissões faltando aos perfis CLAI existentes
-- Remove e recria políticas RLS para paee_modules e rai_modules
-- ============================================================================

-- PARTE 1: Adicionar Permissões Faltando ao Perfil CLAI
-- ============================================================================

INSERT INTO permissions (profile_id, permission)
SELECT p.id, perm.permission::permission_type
FROM profiles p
CROSS JOIN (
  VALUES 
    ('view_dashboard'),
    ('delete_pei'),
    ('view_pei_module'),
    ('add_user'),
    ('edit_user'),
    ('delete_user'),
    ('add_course'),
    ('edit_course'),
    ('delete_course'),
    ('view_demand'),
    ('add_demand'),
    ('edit_demand'),
    ('delete_demand'),
    ('menu_demands'),
    ('menu_settings')
) AS perm(permission)
WHERE p.name = 'CLAI'
  AND NOT EXISTS (
    SELECT 1 FROM permissions perm_check
    WHERE perm_check.profile_id = p.id
      AND perm_check.permission = perm.permission::permission_type
  );

-- PARTE 2: Políticas RLS para paee_modules
-- ============================================================================

-- Habilitar RLS na tabela paee_modules
ALTER TABLE paee_modules ENABLE ROW LEVEL SECURITY;

-- Remover políticas existentes se existirem
DROP POLICY IF EXISTS "Admins acesso total aos módulos PAEE" ON paee_modules;
DROP POLICY IF EXISTS "Admins de grupo podem gerenciar módulos PAEE" ON paee_modules;
DROP POLICY IF EXISTS "Coordenadores podem gerenciar módulos PAEE do curso" ON paee_modules;
DROP POLICY IF EXISTS "Professores podem gerenciar módulos PAEE de suas disciplinas" ON paee_modules;
DROP POLICY IF EXISTS "Estudantes podem ver seus próprios módulos PAEE" ON paee_modules;

-- 1. Admins do sistema têm acesso total
CREATE POLICY "Admins acesso total aos módulos PAEE"
  ON paee_modules FOR ALL
  TO authenticated
  USING (is_system_admin(auth.uid()))
  WITH CHECK (is_system_admin(auth.uid()));

-- 2. Admins de Grupo (CLAI + Administradores) podem ver e editar
CREATE POLICY "Admins de grupo podem gerenciar módulos PAEE"
  ON paee_modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = paee_modules.paee_id
        AND user_is_group_admin(auth.uid(), p.group_id)
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = paee_modules.paee_id
        AND user_is_group_admin(auth.uid(), p.group_id)
    )
  );

-- 3. Coordenadores podem ver e editar módulos do seu curso
CREATE POLICY "Coordenadores podem gerenciar módulos PAEE do curso"
  ON paee_modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM paees p
      JOIN peis pei ON pei.paee_id = p.id
      JOIN courses c ON c.id = pei.course_id
      WHERE p.id = paee_modules.paee_id
        AND c.coordenador_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM paees p
      JOIN peis pei ON pei.paee_id = p.id
      JOIN courses c ON c.id = pei.course_id
      WHERE p.id = paee_modules.paee_id
        AND c.coordenador_id = auth.uid()
    )
  );

-- 4. Professores podem ver e editar módulos onde são docentes
CREATE POLICY "Professores podem gerenciar módulos PAEE de suas disciplinas"
  ON paee_modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM paees p
      JOIN peis pei ON pei.paee_id = p.id
      JOIN pei_disciplines pd ON pd.pei_id = pei.id
      JOIN peas pea ON pea.pei_discipline_id = pd.id
      WHERE p.id = paee_modules.paee_id
        AND pea.teacher_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM paees p
      JOIN peis pei ON pei.paee_id = p.id
      JOIN pei_disciplines pd ON pd.pei_id = pei.id
      JOIN peas pea ON pea.pei_discipline_id = pd.id
      WHERE p.id = paee_modules.paee_id
        AND pea.teacher_id = auth.uid()
    )
  );

-- 5. Estudantes podem ver apenas seus próprios módulos (somente leitura)
CREATE POLICY "Estudantes podem ver seus próprios módulos PAEE"
  ON paee_modules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = paee_modules.paee_id
        AND p.student_id = auth.uid()
    )
  );

-- PARTE 3: Políticas RLS para rai_modules
-- ============================================================================

-- Habilitar RLS na tabela rai_modules
ALTER TABLE rai_modules ENABLE ROW LEVEL SECURITY;

-- Remover políticas existentes se existirem
DROP POLICY IF EXISTS "Admins acesso total aos módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Professores e admins de grupo podem gerenciar módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Coordenadores podem gerenciar módulos RAI do curso" ON rai_modules;
DROP POLICY IF EXISTS "Estudantes podem ver seus próprios módulos RAI" ON rai_modules;

-- 1. Admins do sistema têm acesso total
CREATE POLICY "Admins acesso total aos módulos RAI"
  ON rai_modules FOR ALL
  TO authenticated
  USING (is_system_admin(auth.uid()))
  WITH CHECK (is_system_admin(auth.uid()));

-- 2. Professores e admins de grupo podem gerenciar módulos RAI
CREATE POLICY "Professores e admins de grupo podem gerenciar módulos RAI"
  ON rai_modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees p ON p.id = pei.paee_id
      WHERE r.id = rai_modules.rai_id
        AND (
          pea.teacher_id = auth.uid() 
          OR user_is_group_admin(auth.uid(), p.group_id)
        )
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees p ON p.id = pei.paee_id
      WHERE r.id = rai_modules.rai_id
        AND (
          pea.teacher_id = auth.uid() 
          OR user_is_group_admin(auth.uid(), p.group_id)
        )
    )
  );

-- 3. Coordenadores podem gerenciar módulos RAI do seu curso
CREATE POLICY "Coordenadores podem gerenciar módulos RAI do curso"
  ON rai_modules FOR ALL
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE r.id = rai_modules.rai_id
        AND c.coordenador_id = auth.uid()
    )
  )
  WITH CHECK (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      WHERE r.id = rai_modules.rai_id
        AND c.coordenador_id = auth.uid()
    )
  );

-- 4. Estudantes podem ver apenas seus próprios módulos RAI (somente leitura)
CREATE POLICY "Estudantes podem ver seus próprios módulos RAI"
  ON rai_modules FOR SELECT
  TO authenticated
  USING (
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas pea ON pea.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = pea.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees p ON p.id = pei.paee_id
      WHERE r.id = rai_modules.rai_id
        AND p.student_id = auth.uid()
    )
  );