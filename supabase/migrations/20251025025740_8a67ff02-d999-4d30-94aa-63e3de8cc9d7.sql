-- 1. Corrigir perfil "Administradores" do grupo Administração Geral
UPDATE profiles 
SET is_system_profile = true 
WHERE name = 'Administradores' 
AND group_id = (SELECT id FROM groups WHERE name = 'Administração Geral' LIMIT 1);

-- 2. Atualizar função is_administracao_geral_admin para aceitar ambos os nomes
CREATE OR REPLACE FUNCTION public.is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $function$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name IN ('Administrador', 'Administradores')
      AND g.name = 'Administração Geral'
  )
$function$;

-- 3. Atualizar função create_default_profiles para criar "Administradores" (plural)
CREATE OR REPLACE FUNCTION public.create_default_profiles()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
BEGIN
  -- Não criar perfis padrão para o grupo "Administração Geral"
  IF NEW.name = 'Administração Geral' THEN
    RETURN NEW;
  END IF;
  
  -- Criar os 5 perfis padrão (com "Administradores" no plural)
  INSERT INTO profiles (group_id, name, profile_type, is_system_profile)
  VALUES
    (NEW.id, 'Administradores', 'staff', true),
    (NEW.id, 'CLAI', 'staff', true),
    (NEW.id, 'Coordenadores de Cursos', 'staff', true),
    (NEW.id, 'Estudantes', 'student', true),
    (NEW.id, 'Professores', 'staff', true);
  
  RETURN NEW;
END;
$function$;

-- 4. Atualizar função manage_admin_profile_inheritance
CREATE OR REPLACE FUNCTION public.manage_admin_profile_inheritance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_profile_name TEXT;
  v_group_id UUID;
  v_clai_profile_id UUID;
  v_coord_profile_id UUID;
BEGIN
  -- Buscar informações do perfil
  SELECT p.name, p.group_id 
  INTO v_profile_name, v_group_id
  FROM profiles p 
  WHERE p.id = NEW.profile_id;
  
  -- Se o perfil é "Administrador" ou "Administradores", adicionar aos perfis CLAI e Coordenadores
  IF v_profile_name IN ('Administrador', 'Administradores') THEN
    -- Buscar IDs dos perfis CLAI e Coordenadores do mesmo grupo
    SELECT id INTO v_clai_profile_id 
    FROM profiles 
    WHERE group_id = v_group_id AND name = 'CLAI' 
    LIMIT 1;
    
    SELECT id INTO v_coord_profile_id 
    FROM profiles 
    WHERE group_id = v_group_id AND name = 'Coordenadores de Cursos' 
    LIMIT 1;
    
    -- Inserir nos perfis herdados se não existir
    IF v_clai_profile_id IS NOT NULL THEN
      INSERT INTO user_profiles (user_id, profile_id)
      VALUES (NEW.user_id, v_clai_profile_id)
      ON CONFLICT DO NOTHING;
    END IF;
    
    IF v_coord_profile_id IS NOT NULL THEN
      INSERT INTO user_profiles (user_id, profile_id)
      VALUES (NEW.user_id, v_coord_profile_id)
      ON CONFLICT DO NOTHING;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$function$;

-- 5. Atualizar função remove_admin_profile_inheritance
CREATE OR REPLACE FUNCTION public.remove_admin_profile_inheritance()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $function$
DECLARE
  v_profile_name TEXT;
  v_group_id UUID;
  v_clai_profile_id UUID;
  v_coord_profile_id UUID;
BEGIN
  -- Buscar informações do perfil
  SELECT p.name, p.group_id 
  INTO v_profile_name, v_group_id
  FROM profiles p 
  WHERE p.id = OLD.profile_id;
  
  -- Se o perfil é "Administrador" ou "Administradores", remover dos perfis CLAI e Coordenadores
  IF v_profile_name IN ('Administrador', 'Administradores') THEN
    SELECT id INTO v_clai_profile_id 
    FROM profiles 
    WHERE group_id = v_group_id AND name = 'CLAI' 
    LIMIT 1;
    
    SELECT id INTO v_coord_profile_id 
    FROM profiles 
    WHERE group_id = v_group_id AND name = 'Coordenadores de Cursos' 
    LIMIT 1;
    
    -- Remover dos perfis herdados
    IF v_clai_profile_id IS NOT NULL THEN
      DELETE FROM user_profiles 
      WHERE user_id = OLD.user_id AND profile_id = v_clai_profile_id;
    END IF;
    
    IF v_coord_profile_id IS NOT NULL THEN
      DELETE FROM user_profiles 
      WHERE user_id = OLD.user_id AND profile_id = v_coord_profile_id;
    END IF;
  END IF;
  
  RETURN OLD;
END;
$function$;