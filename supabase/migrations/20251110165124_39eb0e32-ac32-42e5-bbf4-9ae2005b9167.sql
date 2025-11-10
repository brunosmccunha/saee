-- Criar função SECURITY DEFINER para verificar acesso a disciplinas PEI
CREATE OR REPLACE FUNCTION public.user_can_view_pei_discipline(
  p_user_email text,
  p_pei_discipline_id uuid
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
  v_pei_id uuid;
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
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.id = p_pei_discipline_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 3. Coordenador do PEI
  SELECT pei_id INTO v_pei_id
  FROM pei_disciplines
  WHERE id = p_pei_discipline_id;
  
  IF v_pei_id IS NOT NULL THEN
    SELECT EXISTS (
      SELECT 1
      FROM peis
      WHERE id = v_pei_id
        AND coordinator_id = v_user_id
    ) INTO v_has_access;
    
    IF v_has_access THEN
      RETURN true;
    END IF;
  END IF;
  
  -- 4. CLAI ou admin do grupo
  SELECT pa.group_id INTO v_group_id
  FROM pei_disciplines pd
  JOIN peis pei ON pei.id = pd.pei_id
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE pd.id = p_pei_discipline_id;
  
  IF v_group_id IS NOT NULL THEN
    SELECT (
      user_has_profile_in_group(p_user_email, v_group_id, 'CLAI') OR
      is_group_admin(p_user_email, v_group_id)
    ) INTO v_has_access;
  END IF;
  
  RETURN COALESCE(v_has_access, false);
END;
$$;

-- Dropar políticas RLS existentes de pei_disciplines
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem ver disciplinas PEI do grupo" ON pei_disciplines;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem atualizar disciplinas PEI do" ON pei_disciplines;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem inserir disciplinas PEI no g" ON pei_disciplines;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem deletar disciplinas PEI do g" ON pei_disciplines;

-- Criar políticas simplificadas usando a função SECURITY DEFINER
CREATE POLICY "Usuários autorizados podem ver disciplinas PEI"
ON pei_disciplines FOR SELECT
USING (user_can_view_pei_discipline((auth.jwt() ->> 'email')::text, id));

CREATE POLICY "Usuários autorizados podem atualizar disciplinas PEI"
ON pei_disciplines FOR UPDATE
USING (user_can_view_pei_discipline((auth.jwt() ->> 'email')::text, id));

CREATE POLICY "Usuários autorizados podem inserir disciplinas PEI"
ON pei_disciplines FOR INSERT
WITH CHECK (user_can_view_pei_discipline((auth.jwt() ->> 'email')::text, id));

CREATE POLICY "Usuários autorizados podem deletar disciplinas PEI"
ON pei_disciplines FOR DELETE
USING (user_can_view_pei_discipline((auth.jwt() ->> 'email')::text, id));