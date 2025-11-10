-- 1. Criar função otimizada para verificar acesso ao histórico de edição
CREATE OR REPLACE FUNCTION public.user_can_view_module_history(p_user_email text, p_module_type text, p_module_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT CASE 
    -- Admin sempre pode
    WHEN is_system_admin(p_user_email) THEN true
    
    -- Módulo PEA: verificar se é professor ou admin do grupo
    WHEN p_module_type = 'pea' THEN EXISTS (
      SELECT 1 FROM pea_modules pm
      JOIN peas p ON p.id = pm.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users u ON u.email = p_user_email
      WHERE pm.id = p_module_id
        AND (
          p.teacher_id = u.id 
          OR is_group_admin(p_user_email, pa.group_id)
          OR user_has_profile_in_group(p_user_email, pa.group_id, 'CLAI')
        )
    )
    
    -- Módulo RAI: verificar se é professor ou admin
    WHEN p_module_type = 'rai' THEN EXISTS (
      SELECT 1 FROM rai_modules rm
      JOIN rais r ON r.id = rm.rai_id
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users u ON u.email = p_user_email
      WHERE rm.id = p_module_id
        AND (
          p.teacher_id = u.id
          OR is_group_admin(p_user_email, pa.group_id)
          OR user_has_profile_in_group(p_user_email, pa.group_id, 'CLAI')
        )
    )
    
    ELSE false
  END;
$$;

-- 2. Recriar política de SELECT sem subqueries aninhadas
DROP POLICY IF EXISTS "module_edit_history_select_optimized" ON module_edit_history;

CREATE POLICY "module_edit_history_select_optimized"
ON module_edit_history
FOR SELECT
TO public
USING (
  user_can_view_module_history(
    (auth.jwt() ->> 'email'::text),
    module_type,
    module_id
  )
);

-- 3. Adicionar índices para performance
CREATE INDEX IF NOT EXISTS idx_module_edit_history_module 
  ON module_edit_history(module_type, module_id);

CREATE INDEX IF NOT EXISTS idx_pea_modules_pea_id_covering
  ON pea_modules(pea_id, id);

CREATE INDEX IF NOT EXISTS idx_rai_modules_rai_id_covering
  ON rai_modules(rai_id, id);