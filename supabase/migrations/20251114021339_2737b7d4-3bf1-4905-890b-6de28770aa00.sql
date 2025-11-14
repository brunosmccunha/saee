-- ================================================
-- SINCRONIZAÇÃO AUTOMÁTICA: user_profiles → user_roles
-- ================================================

-- Fase 1: Função de mapeamento perfil → role
CREATE OR REPLACE FUNCTION public.sync_user_roles_from_profiles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_name text;
  v_role app_role;
  v_group_id uuid;
  v_group_name text;
BEGIN
  -- Buscar informações do perfil e grupo
  SELECT p.name, p.group_id, g.name 
  INTO v_profile_name, v_group_id, v_group_name
  FROM profiles p
  JOIN groups g ON g.id = p.group_id
  WHERE p.id = NEW.profile_id;
  
  -- Mapear perfil → role
  v_role := CASE
    -- Administração Geral → system_admin
    WHEN v_profile_name IN ('Administrador', 'Administradores') 
      AND v_group_name = 'Administração Geral'
    THEN 'system_admin'::app_role
    
    -- CLAI → clai_admin
    WHEN v_profile_name = 'CLAI' THEN 'clai_admin'::app_role
    
    -- Perfis de grupos locais
    WHEN v_profile_name IN ('Administrador', 'Administradores') THEN 'group_admin'::app_role
    WHEN v_profile_name ILIKE '%coordenador%' THEN 'coordinator'::app_role
    WHEN v_profile_name ILIKE '%professor%' THEN 'teacher'::app_role
    WHEN v_profile_name ILIKE '%estudante%' THEN 'student'::app_role
    WHEN v_profile_name ILIKE '%respons%' THEN 'guardian'::app_role
    
    ELSE NULL
  END;
  
  -- Inserir em user_roles se role foi mapeado
  IF v_role IS NOT NULL THEN
    INSERT INTO user_roles (user_id, role, group_id)
    VALUES (NEW.user_id, v_role, v_group_id)
    ON CONFLICT (user_id, role) DO NOTHING;
    
    RAISE NOTICE 'Role sincronizado: user_id=%, role=%, group=%', NEW.user_id, v_role, v_group_name;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Fase 2: Função para remover roles ao deletar perfis
CREATE OR REPLACE FUNCTION public.remove_user_role_from_profile()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_profile_name text;
  v_role app_role;
  v_group_name text;
BEGIN
  -- Buscar nome do perfil e grupo
  SELECT p.name, g.name 
  INTO v_profile_name, v_group_name
  FROM profiles p
  JOIN groups g ON g.id = p.group_id
  WHERE p.id = OLD.profile_id;
  
  -- Mapear perfil → role
  v_role := CASE
    WHEN v_profile_name IN ('Administrador', 'Administradores') 
      AND v_group_name = 'Administração Geral'
    THEN 'system_admin'::app_role
    
    WHEN v_profile_name = 'CLAI' THEN 'clai_admin'::app_role
    WHEN v_profile_name IN ('Administrador', 'Administradores') THEN 'group_admin'::app_role
    WHEN v_profile_name ILIKE '%coordenador%' THEN 'coordinator'::app_role
    WHEN v_profile_name ILIKE '%professor%' THEN 'teacher'::app_role
    WHEN v_profile_name ILIKE '%estudante%' THEN 'student'::app_role
    WHEN v_profile_name ILIKE '%respons%' THEN 'guardian'::app_role
    ELSE NULL
  END;
  
  -- Remover role correspondente
  IF v_role IS NOT NULL THEN
    DELETE FROM user_roles
    WHERE user_id = OLD.user_id AND role = v_role;
    
    RAISE NOTICE 'Role removido: user_id=%, role=%, group=%', OLD.user_id, v_role, v_group_name;
  END IF;
  
  RETURN OLD;
END;
$$;

-- Fase 3: Criar triggers
DROP TRIGGER IF EXISTS trg_sync_user_roles_insert ON user_profiles;
CREATE TRIGGER trg_sync_user_roles_insert
  AFTER INSERT ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION sync_user_roles_from_profiles();

DROP TRIGGER IF EXISTS trg_remove_user_role ON user_profiles;
CREATE TRIGGER trg_remove_user_role
  BEFORE DELETE ON user_profiles
  FOR EACH ROW
  EXECUTE FUNCTION remove_user_role_from_profile();

-- Fase 4: Popular user_roles para usuários existentes
INSERT INTO user_roles (user_id, role, group_id)
SELECT DISTINCT
  up.user_id,
  CASE
    WHEN p.name IN ('Administrador', 'Administradores') 
      AND g.name = 'Administração Geral'
    THEN 'system_admin'::app_role
    
    WHEN p.name = 'CLAI' THEN 'clai_admin'::app_role
    WHEN p.name IN ('Administrador', 'Administradores') THEN 'group_admin'::app_role
    WHEN p.name ILIKE '%coordenador%' THEN 'coordinator'::app_role
    WHEN p.name ILIKE '%professor%' THEN 'teacher'::app_role
    WHEN p.name ILIKE '%estudante%' THEN 'student'::app_role
    WHEN p.name ILIKE '%respons%' THEN 'guardian'::app_role
  END as role,
  p.group_id
FROM user_profiles up
JOIN profiles p ON p.id = up.profile_id
JOIN groups g ON g.id = p.group_id
WHERE CASE
    WHEN p.name IN ('Administrador', 'Administradores') 
      AND g.name = 'Administração Geral'
    THEN 'system_admin'::app_role
    
    WHEN p.name = 'CLAI' THEN 'clai_admin'::app_role
    WHEN p.name IN ('Administrador', 'Administradores') THEN 'group_admin'::app_role
    WHEN p.name ILIKE '%coordenador%' THEN 'coordinator'::app_role
    WHEN p.name ILIKE '%professor%' THEN 'teacher'::app_role
    WHEN p.name ILIKE '%estudante%' THEN 'student'::app_role
    WHEN p.name ILIKE '%respons%' THEN 'guardian'::app_role
  END IS NOT NULL
ON CONFLICT (user_id, role) DO NOTHING;