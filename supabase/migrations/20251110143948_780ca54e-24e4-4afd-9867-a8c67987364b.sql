-- Criar função otimizada para verificar permissão de visualização de módulos PEA
CREATE OR REPLACE FUNCTION public.user_can_view_pea_module(
  p_user_email text, 
  p_pea_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID;
  v_paee_group_id UUID;
BEGIN
  -- Admin sempre pode ver
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar user_id
  SELECT id INTO v_user_id 
  FROM users 
  WHERE email = p_user_email 
  LIMIT 1;
  
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- É o professor do PEA?
  IF EXISTS (
    SELECT 1 FROM peas 
    WHERE id = p_pea_id 
      AND teacher_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar group_id do PAEE para verificar CLAI/Admin
  SELECT pa.group_id INTO v_paee_group_id
  FROM peas p
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE p.id = p_pea_id
  LIMIT 1;
  
  -- É CLAI ou Admin do mesmo grupo?
  IF v_paee_group_id IS NOT NULL AND EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE up.user_id = v_user_id
      AND prof.group_id = v_paee_group_id
      AND prof.name IN ('CLAI', 'Administradores')
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- É coordenador do curso?
  IF EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE p.id = p_pea_id
      AND c.coordenador_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- Criar função otimizada para verificar permissão de visualização de módulos RAI
CREATE OR REPLACE FUNCTION public.user_can_view_rai_module(
  p_user_email text, 
  p_rai_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID;
  v_paee_group_id UUID;
BEGIN
  -- Admin sempre pode ver
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar user_id
  SELECT id INTO v_user_id 
  FROM users 
  WHERE email = p_user_email 
  LIMIT 1;
  
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- É o professor do RAI (via PEA)?
  IF EXISTS (
    SELECT 1 
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    WHERE r.id = p_rai_id 
      AND p.teacher_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar group_id do PAEE para verificar CLAI/Admin
  SELECT pa.group_id INTO v_paee_group_id
  FROM rais r
  JOIN peas p ON p.id = r.pea_id
  JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE r.id = p_rai_id
  LIMIT 1;
  
  -- É CLAI ou Admin do mesmo grupo?
  IF v_paee_group_id IS NOT NULL AND EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE up.user_id = v_user_id
      AND prof.group_id = v_paee_group_id
      AND prof.name IN ('CLAI', 'Administradores')
  ) THEN
    RETURN TRUE;
  END IF;
  
  -- É coordenador do curso?
  IF EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE r.id = p_rai_id
      AND c.coordenador_id = v_user_id
  ) THEN
    RETURN TRUE;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- Substituir políticas RLS de pea_modules pelas otimizadas
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PEA" ON pea_modules;
DROP POLICY IF EXISTS "Docentes podem atualizar módulos PEA" ON pea_modules;
DROP POLICY IF EXISTS "Docentes podem inserir módulos PEA" ON pea_modules;

CREATE POLICY "Usuários autorizados podem ver módulos PEA"
ON pea_modules FOR SELECT
USING (user_can_view_pea_module((auth.jwt() ->> 'email'), pea_id));

CREATE POLICY "Docentes podem atualizar módulos PEA"
ON pea_modules FOR UPDATE
USING (user_can_view_pea_module((auth.jwt() ->> 'email'), pea_id));

CREATE POLICY "Docentes podem inserir módulos PEA"
ON pea_modules FOR INSERT
WITH CHECK (user_can_view_pea_module((auth.jwt() ->> 'email'), pea_id));

-- Substituir políticas RLS de rai_modules pelas otimizadas
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Docentes podem atualizar módulos RAI" ON rai_modules;
DROP POLICY IF EXISTS "Docentes podem inserir módulos RAI" ON rai_modules;

CREATE POLICY "Usuários autorizados podem ver módulos RAI"
ON rai_modules FOR SELECT
USING (user_can_view_rai_module((auth.jwt() ->> 'email'), rai_id));

CREATE POLICY "Docentes podem atualizar módulos RAI"
ON rai_modules FOR UPDATE
USING (user_can_view_rai_module((auth.jwt() ->> 'email'), rai_id));

CREATE POLICY "Docentes podem inserir módulos RAI"
ON rai_modules FOR INSERT
WITH CHECK (user_can_view_rai_module((auth.jwt() ->> 'email'), rai_id));