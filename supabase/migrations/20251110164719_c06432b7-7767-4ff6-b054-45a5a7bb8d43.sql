-- Criar função SECURITY DEFINER para verificar acesso aos módulos PAEE
CREATE OR REPLACE FUNCTION public.user_can_view_paee_module(
  p_user_email text, 
  p_paee_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_user_id uuid;
  v_has_access boolean := false;
  v_group_id uuid;
BEGIN
  -- Buscar user_id
  SELECT id INTO v_user_id
  FROM users
  WHERE email = p_user_email;
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- 1. Admin do sistema
  IF is_system_admin(p_user_email) THEN
    RETURN true;
  END IF;
  
  -- 2. Professor com user_disciplines ativa
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pa.id = p_paee_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 3. Coordenador do curso
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    WHERE pa.id = p_paee_id
      AND pei.coordinator_id = v_user_id
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 4. Estudante ou responsável
  SELECT EXISTS (
    SELECT 1
    FROM paees pa
    JOIN users student ON student.id = pa.student_id
    WHERE pa.id = p_paee_id
      AND (student.id = v_user_id OR student.responsible_id = v_user_id)
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 5. CLAI ou admin do grupo
  SELECT pa.group_id INTO v_group_id
  FROM paees pa
  WHERE pa.id = p_paee_id;
  
  IF v_group_id IS NOT NULL THEN
    SELECT (
      user_has_profile_in_group(p_user_email, v_group_id, 'CLAI') OR
      is_group_admin(p_user_email, v_group_id)
    ) INTO v_has_access;
  END IF;
  
  RETURN COALESCE(v_has_access, false);
END;
$$;

-- Dropar políticas RLS complexas existentes de paee_modules
DROP POLICY IF EXISTS "Professores podem ver módulos PAEE de seus alunos" ON paee_modules;
DROP POLICY IF EXISTS "Coordenadores podem ver módulos PAEE de seus cursos" ON paee_modules;
DROP POLICY IF EXISTS "Estudantes podem ver módulos de seus PAEEs" ON paee_modules;
DROP POLICY IF EXISTS "Responsáveis podem ver módulos PAEE de filhos menores" ON paee_modules;

-- Criar política simplificada para SELECT usando a função SECURITY DEFINER
CREATE POLICY "Usuários autorizados podem ver módulos PAEE"
ON paee_modules FOR SELECT
USING (user_can_view_paee_module((auth.jwt() ->> 'email')::text, paee_id));