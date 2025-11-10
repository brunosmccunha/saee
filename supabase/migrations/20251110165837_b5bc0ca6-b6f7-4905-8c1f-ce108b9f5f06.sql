-- Criar função SECURITY DEFINER para verificar acesso a disciplinas
CREATE OR REPLACE FUNCTION public.user_can_view_discipline(
  p_user_email text,
  p_discipline_id uuid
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
  
  -- 1. Admin global
  IF is_global_admin(p_user_email) THEN
    RETURN true;
  END IF;
  
  -- 2. Disciplina sem grupo (pública)
  SELECT group_id INTO v_group_id
  FROM disciplines
  WHERE id = p_discipline_id;
  
  IF v_group_id IS NULL THEN
    RETURN true;
  END IF;
  
  -- 3. Disciplina do mesmo grupo do usuário
  IF v_group_id = get_user_group_id(p_user_email) THEN
    RETURN true;
  END IF;
  
  -- 4. Professor com user_disciplines ativa (NOVO - resolve o problema!)
  SELECT EXISTS (
    SELECT 1
    FROM user_disciplines ud
    WHERE ud.discipline_id = p_discipline_id
      AND ud.user_id = v_user_id
      AND ud.active = true
  ) INTO v_has_access;
  
  RETURN COALESCE(v_has_access, false);
END;
$$;

-- Dropar política RLS existente de SELECT em disciplines
DROP POLICY IF EXISTS "Usuários podem ver disciplinas do seu grupo" ON disciplines;

-- Criar política simplificada usando a função SECURITY DEFINER
CREATE POLICY "Usuários autorizados podem ver disciplinas"
ON disciplines FOR SELECT
USING (user_can_view_discipline((auth.jwt() ->> 'email')::text, id));