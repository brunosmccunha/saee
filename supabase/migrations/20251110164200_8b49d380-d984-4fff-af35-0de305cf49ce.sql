-- Criar função SECURITY DEFINER para verificar acesso aos módulos PEI
CREATE OR REPLACE FUNCTION public.user_can_view_pei_module(
  p_user_email text, 
  p_pei_id uuid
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
  
  -- 1. Verificar se é admin do sistema (mais rápido)
  IF is_system_admin(p_user_email) THEN
    RETURN true;
  END IF;
  
  -- 2. Verificar se tem user_disciplines ativa para este PEI
  SELECT EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = p_pei_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 3. Verificar se é coordenador do PEI
  SELECT EXISTS (
    SELECT 1
    FROM peis
    WHERE id = p_pei_id
      AND coordinator_id = v_user_id
  ) INTO v_has_access;
  
  IF v_has_access THEN
    RETURN true;
  END IF;
  
  -- 4. Verificar se tem perfil CLAI ou é admin do grupo
  SELECT pa.group_id INTO v_group_id
  FROM peis pei
  JOIN paees pa ON pa.id = pei.paee_id
  WHERE pei.id = p_pei_id;
  
  IF v_group_id IS NOT NULL THEN
    SELECT (
      user_has_profile_in_group(p_user_email, v_group_id, 'CLAI') OR
      is_group_admin(p_user_email, v_group_id)
    ) INTO v_has_access;
  END IF;
  
  RETURN COALESCE(v_has_access, false);
END;
$$;

-- Dropar políticas RLS existentes problemáticas
DROP POLICY IF EXISTS "Docentes podem ver módulos PEI de suas disciplinas" ON pei_modules;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem ver módulos PEI do grupo" ON pei_modules;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem atualizar módulos PEI do gr" ON pei_modules;
DROP POLICY IF EXISTS "CLAI, Coordenadores e Admins podem inserir módulos PEI no grup" ON pei_modules;

-- Criar novas políticas RLS simplificadas usando a função SECURITY DEFINER
CREATE POLICY "Usuários autorizados podem ver módulos PEI"
ON pei_modules FOR SELECT
USING (user_can_view_pei_module((auth.jwt() ->> 'email')::text, pei_id));

CREATE POLICY "Usuários autorizados podem atualizar módulos PEI"
ON pei_modules FOR UPDATE
USING (user_can_view_pei_module((auth.jwt() ->> 'email')::text, pei_id));

CREATE POLICY "Usuários autorizados podem inserir módulos PEI"
ON pei_modules FOR INSERT
WITH CHECK (user_can_view_pei_module((auth.jwt() ->> 'email')::text, pei_id));