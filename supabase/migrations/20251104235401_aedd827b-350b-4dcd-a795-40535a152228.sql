-- FASE 1: Atualizar policy de pea_modules para usar user_can_access_pea_fast

-- Remover policy atual
DROP POLICY IF EXISTS "Docentes podem gerenciar módulos PEA das suas disciplinas" ON pea_modules;

-- Criar nova policy para visualização usando user_can_access_pea_fast
CREATE POLICY "Usuários autorizados podem ver módulos PEA"
ON pea_modules FOR SELECT
USING (user_can_access_pea_fast((auth.jwt() ->> 'email'::text), pea_id));

-- Criar policy para atualização (apenas docentes da disciplina)
CREATE POLICY "Docentes podem atualizar módulos PEA"
ON pea_modules FOR UPDATE
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR EXISTS (
    SELECT 1 FROM peas p
    WHERE p.id = pea_modules.pea_id
      AND p.teacher_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- Criar policy para inserção (apenas docentes da disciplina)
CREATE POLICY "Docentes podem inserir módulos PEA"
ON pea_modules FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR EXISTS (
    SELECT 1 FROM peas p
    WHERE p.id = pea_modules.pea_id
      AND p.teacher_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text))
  )
);

-- FASE 2: Atualizar função user_can_access_rai_fast para incluir admins de grupo

CREATE OR REPLACE FUNCTION user_can_access_rai_fast(p_user_email text, p_rai_id uuid)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id UUID;
BEGIN
  -- Admin global tem acesso total
  IF is_system_admin(p_user_email) THEN
    RETURN TRUE;
  END IF;
  
  SELECT id INTO v_user_id FROM users WHERE email = p_user_email LIMIT 1;
  IF v_user_id IS NULL THEN
    RETURN FALSE;
  END IF;
  
  -- Professor da disciplina OU admin do grupo
  RETURN EXISTS(
    SELECT 1 
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    WHERE r.id = p_rai_id 
      AND p.teacher_id = v_user_id
  )
  OR EXISTS(
    SELECT 1 
    FROM rais r
    JOIN peas p ON p.id = r.pea_id
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    JOIN user_profiles up ON up.user_id = v_user_id
    JOIN profiles prof ON prof.id = up.profile_id
    WHERE r.id = p_rai_id
      AND prof.group_id = pa.group_id
      AND prof.name IN ('CLAI', 'Administradores')
  );
END;
$$;