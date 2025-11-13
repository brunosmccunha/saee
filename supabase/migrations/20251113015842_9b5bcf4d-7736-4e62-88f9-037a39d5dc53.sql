-- ========================================
-- FASE 1: Ajustar Políticas RLS de PEAs
-- Remover permissão de DELETE para docentes
-- ========================================

-- Remover política que permite docentes deletarem
DROP POLICY IF EXISTS "teachers_delete_own_peas" ON peas;

-- Criar nova política de DELETE apenas para admins
CREATE POLICY "admins_delete_peas"
ON peas FOR DELETE
TO public
USING (
  is_system_admin(get_current_user_email())
);

-- ========================================
-- FASE 2: Criar Tabela de Auditoria de Remoções
-- ========================================

CREATE TABLE pei_discipline_removal_log (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Dados da remoção
  removed_at timestamp with time zone NOT NULL DEFAULT now(),
  removed_by uuid REFERENCES users(id) NOT NULL,
  removal_reason text NOT NULL,
  
  -- Dados do PEI
  pei_id uuid NOT NULL,
  
  -- Dados da disciplina removida
  discipline_id uuid REFERENCES disciplines(id) NOT NULL,
  discipline_name text NOT NULL,
  
  -- Dados do PEA (se existia)
  had_pea boolean NOT NULL DEFAULT false,
  pea_id uuid,
  pea_status text,
  pea_teacher_id uuid,
  pea_teacher_name text,
  pea_data jsonb,
  
  -- Dados do RAI (se existia)
  had_rai boolean NOT NULL DEFAULT false,
  rai_id uuid,
  rai_status text,
  rai_data jsonb,
  
  created_at timestamp with time zone DEFAULT now()
);

-- RLS Policies
ALTER TABLE pei_discipline_removal_log ENABLE ROW LEVEL SECURITY;

-- Admins podem ver tudo
CREATE POLICY "admins_view_removal_log"
ON pei_discipline_removal_log FOR SELECT
USING (
  is_system_admin(get_current_user_email())
);

-- Coordenadores podem ver remoções do seu curso
CREATE POLICY "coordinators_view_course_removal_log"
ON pei_discipline_removal_log FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = pei_discipline_removal_log.pei_id
      AND c.coordenador_id = auth.uid()
  )
);

-- Apenas admins/coordenadores podem inserir logs
CREATE POLICY "authorized_users_insert_removal_log"
ON pei_discipline_removal_log FOR INSERT
WITH CHECK (
  is_system_admin(get_current_user_email())
  OR
  EXISTS (
    SELECT 1
    FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.id = pei_discipline_removal_log.pei_id
      AND c.coordenador_id = auth.uid()
  )
);

-- Índices para performance
CREATE INDEX idx_pei_discipline_removal_log_pei_id 
  ON pei_discipline_removal_log(pei_id);
CREATE INDEX idx_pei_discipline_removal_log_removed_by 
  ON pei_discipline_removal_log(removed_by);
CREATE INDEX idx_pei_discipline_removal_log_discipline_id 
  ON pei_discipline_removal_log(discipline_id);