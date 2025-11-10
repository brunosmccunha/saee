-- Dropar política que depende da função
DROP POLICY IF EXISTS "Professores podem ver PAEEs" ON paees;

-- Dropar e recriar função
DROP FUNCTION IF EXISTS public.user_can_view_paee_by_teaching(text, uuid);

-- Criar função otimizada para verificar se professor pode acessar PAEE
CREATE OR REPLACE FUNCTION public.user_can_view_paee_by_teaching(p_user_email text, p_paee_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Admin tem acesso total
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  -- Buscar user_id
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Professor pode ver PAEE se leciona QUALQUER disciplina do curso do aluno
  RETURN EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN course_disciplines cd ON cd.course_id = pei.course_id
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE pa.id = p_paee_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  );
END;
$$;

-- Recriar política para professores verem PAEEs
CREATE POLICY "Professores podem ver PAEEs"
ON paees FOR SELECT
USING (user_can_view_paee_by_teaching((auth.jwt() ->> 'email'), id));

-- Atualizar política de SELECT para PEA modules incluindo coordenadores
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PEA" ON pea_modules;
CREATE POLICY "Usuários autorizados podem ver módulos PEA"
ON pea_modules FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')) OR
  -- Professor da disciplina
  EXISTS (
    SELECT 1 FROM peas p
    JOIN users u ON u.id = p.teacher_id
    WHERE p.id = pea_modules.pea_id 
      AND u.email = (auth.jwt() ->> 'email')
  ) OR
  -- CLAI/Admin do grupo
  EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email')
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE p.id = pea_modules.pea_id
      AND prof.group_id = pa.group_id
      AND prof.name IN ('CLAI', 'Administradores')
  ) OR
  -- Coordenador do curso
  EXISTS (
    SELECT 1
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    JOIN users u ON u.id = c.coordenador_id
    WHERE p.id = pea_modules.pea_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);

-- Atualizar política de SELECT para RAI modules incluindo coordenadores
DROP POLICY IF EXISTS "rai_modules_select_optimized" ON rai_modules;
CREATE POLICY "rai_modules_select_optimized"
ON rai_modules FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email')) OR
  -- Professor da disciplina (via PEA)
  EXISTS (
    SELECT 1 
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN users u ON u.id = p.teacher_id
    WHERE r.id = rai_modules.rai_id 
      AND u.email = (auth.jwt() ->> 'email')
  ) OR
  -- CLAI/Admin do grupo
  EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN users u ON u.email = (auth.jwt() ->> 'email')
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE r.id = rai_modules.rai_id
      AND prof.group_id = pa.group_id
      AND prof.name IN ('CLAI', 'Administradores')
  ) OR
  -- Coordenador do curso
  EXISTS (
    SELECT 1
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    JOIN users u ON u.id = c.coordenador_id
    WHERE r.id = rai_modules.rai_id
      AND u.email = (auth.jwt() ->> 'email')
  )
);