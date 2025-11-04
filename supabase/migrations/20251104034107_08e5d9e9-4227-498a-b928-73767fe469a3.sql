
-- ===========================================
-- LIMPAR POLICIES ANTIGAS
-- ===========================================

-- RAI_MODULES: Remover todas as policies antigas
DO $$ 
BEGIN
  DROP POLICY IF EXISTS "rai_modules_select_optimized" ON rai_modules;
  DROP POLICY IF EXISTS "rai_modules_insert_optimized" ON rai_modules;
  DROP POLICY IF EXISTS "rai_modules_update_optimized" ON rai_modules;
  DROP POLICY IF EXISTS "Docentes podem gerenciar módulos RAI das suas disciplinas" ON rai_modules;
END $$;

-- MODULE_EDIT_HISTORY: Remover policies antigas
DO $$
BEGIN
  DROP POLICY IF EXISTS "module_edit_history_select_optimized" ON module_edit_history;
  DROP POLICY IF EXISTS "module_edit_history_insert_optimized" ON module_edit_history;
  DROP POLICY IF EXISTS "Docentes podem ver histórico" ON module_edit_history;
  DROP POLICY IF EXISTS "Sistema pode inserir histórico" ON module_edit_history;
END $$;

-- DOCUMENT_COMMENTS: Remover policy antiga
DO $$
BEGIN
  DROP POLICY IF EXISTS "document_comments_select_optimized" ON document_comments;
  DROP POLICY IF EXISTS "Usuários do grupo podem ver comentários" ON document_comments;
END $$;

-- ===========================================
-- FUNÇÕES AUXILIARES OTIMIZADAS
-- ===========================================

CREATE OR REPLACE FUNCTION public.user_can_access_rai_fast(
  p_user_email TEXT,
  p_rai_id UUID
) RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  RETURN EXISTS(
    SELECT 1 
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    WHERE r.id = p_rai_id 
      AND p.teacher_id = v_user_id
  );
END;
$$;

CREATE OR REPLACE FUNCTION public.user_can_access_pea_fast(
  p_user_email TEXT,
  p_pea_id UUID
) RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  RETURN EXISTS(
    SELECT 1 
    FROM peas p
    WHERE p.id = p_pea_id 
      AND p.teacher_id = v_user_id
  ) OR EXISTS(
    SELECT 1 
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = v_user_id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE p.id = p_pea_id
      AND prof.group_id = pa.group_id
      AND prof.name IN ('CLAI', 'Administradores')
  );
END;
$$;

-- ===========================================
-- NOVAS POLICIES OTIMIZADAS
-- ===========================================

-- RAI_MODULES
CREATE POLICY "rai_modules_select_optimized"
ON rai_modules FOR SELECT
USING (user_can_access_rai_fast((auth.jwt() ->> 'email'::text), rai_id));

CREATE POLICY "rai_modules_insert_optimized"
ON rai_modules FOR INSERT
WITH CHECK (user_can_access_rai_fast((auth.jwt() ->> 'email'::text), rai_id));

CREATE POLICY "rai_modules_update_optimized"
ON rai_modules FOR UPDATE
USING (user_can_access_rai_fast((auth.jwt() ->> 'email'::text), rai_id));

-- MODULE_EDIT_HISTORY
CREATE POLICY "module_edit_history_select_optimized"
ON module_edit_history FOR SELECT
USING (
  CASE module_type
    WHEN 'rai' THEN (
      SELECT user_can_access_rai_fast(
        (auth.jwt() ->> 'email'::text),
        (SELECT rai_id FROM rai_modules WHERE rai_modules.id = module_edit_history.module_id LIMIT 1)
      )
    )
    WHEN 'pea' THEN (
      SELECT user_can_access_pea_fast(
        (auth.jwt() ->> 'email'::text),
        (SELECT pea_id FROM pea_modules WHERE pea_modules.id = module_edit_history.module_id LIMIT 1)
      )
    )
    ELSE is_system_admin((auth.jwt() ->> 'email'::text))
  END
);

CREATE POLICY "module_edit_history_insert_optimized"
ON module_edit_history FOR INSERT
WITH CHECK (
  editor_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text) LIMIT 1)
  OR is_system_admin((auth.jwt() ->> 'email'::text))
);

-- DOCUMENT_COMMENTS
CREATE POLICY "document_comments_select_optimized"
ON document_comments FOR SELECT
USING (
  CASE document_type
    WHEN 'rai' THEN user_can_access_rai_fast((auth.jwt() ->> 'email'::text), document_id)
    WHEN 'pea' THEN user_can_access_pea_fast((auth.jwt() ->> 'email'::text), document_id)
    ELSE is_system_admin((auth.jwt() ->> 'email'::text))
  END
);

-- ===========================================
-- ÍNDICES OTIMIZADOS
-- ===========================================

CREATE INDEX IF NOT EXISTS idx_rais_pea_id ON rais(pea_id);
CREATE INDEX IF NOT EXISTS idx_peas_teacher_id ON peas(teacher_id);
CREATE INDEX IF NOT EXISTS idx_module_edit_history_module ON module_edit_history(module_type, module_id);
CREATE INDEX IF NOT EXISTS idx_document_comments_lookup ON document_comments(document_type, document_id);
