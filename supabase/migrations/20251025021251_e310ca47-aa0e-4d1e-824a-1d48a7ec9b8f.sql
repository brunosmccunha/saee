-- Adicionar coluna is_protected na tabela groups
ALTER TABLE groups ADD COLUMN IF NOT EXISTS is_protected BOOLEAN DEFAULT false;

-- Adicionar coluna is_system_profile na tabela profiles
ALTER TABLE profiles ADD COLUMN IF NOT EXISTS is_system_profile BOOLEAN DEFAULT false;

-- Renomear o grupo "Administrador Global" para "Administração Geral"
UPDATE groups 
SET name = 'Administração Geral', is_protected = true 
WHERE name = 'Administrador Global';

-- Marcar o perfil "Administrador" do grupo "Administração Geral" como protegido
UPDATE profiles 
SET is_system_profile = true 
WHERE name = 'Administrador' 
AND group_id = (SELECT id FROM groups WHERE name = 'Administração Geral' LIMIT 1);

-- Criar função para criar perfis padrão ao criar um grupo
CREATE OR REPLACE FUNCTION create_default_profiles()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Não criar perfis padrão para o grupo "Administração Geral"
  IF NEW.name = 'Administração Geral' THEN
    RETURN NEW;
  END IF;
  
  -- Criar os 5 perfis padrão
  INSERT INTO profiles (group_id, name, profile_type, is_system_profile)
  VALUES
    (NEW.id, 'Administrador', 'staff', true),
    (NEW.id, 'CLAI', 'staff', true),
    (NEW.id, 'Coordenadores de Cursos', 'staff', true),
    (NEW.id, 'Estudantes', 'student', true),
    (NEW.id, 'Professores', 'staff', true);
  
  RETURN NEW;
END;
$$;

-- Trigger para criar perfis ao criar um grupo
DROP TRIGGER IF EXISTS on_group_created ON groups;
CREATE TRIGGER on_group_created
AFTER INSERT ON groups
FOR EACH ROW
EXECUTE FUNCTION create_default_profiles();

-- Função para gerenciar herança de perfis (Administrador -> CLAI + Coordenadores)
CREATE OR REPLACE FUNCTION manage_admin_profile_inheritance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
  
  -- Se o perfil é "Administrador", adicionar aos perfis CLAI e Coordenadores
  IF v_profile_name = 'Administrador' THEN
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
$$;

-- Trigger para adicionar perfis herdados ao adicionar usuário ao perfil Administrador
DROP TRIGGER IF EXISTS on_admin_profile_added ON user_profiles;
CREATE TRIGGER on_admin_profile_added
AFTER INSERT ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION manage_admin_profile_inheritance();

-- Função para remover herança ao remover do perfil Administrador
CREATE OR REPLACE FUNCTION remove_admin_profile_inheritance()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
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
  
  -- Se o perfil é "Administrador", remover dos perfis CLAI e Coordenadores
  IF v_profile_name = 'Administrador' THEN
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
$$;

-- Trigger para remover perfis herdados ao remover usuário do perfil Administrador
DROP TRIGGER IF EXISTS on_admin_profile_removed ON user_profiles;
CREATE TRIGGER on_admin_profile_removed
BEFORE DELETE ON user_profiles
FOR EACH ROW
EXECUTE FUNCTION remove_admin_profile_inheritance();

-- Adicionar constraint unique para evitar duplicação em user_profiles
ALTER TABLE user_profiles 
DROP CONSTRAINT IF EXISTS user_profiles_user_profile_unique;

ALTER TABLE user_profiles 
ADD CONSTRAINT user_profiles_user_profile_unique 
UNIQUE (user_id, profile_id);

-- Função auxiliar para verificar se é admin da "Administração Geral"
CREATE OR REPLACE FUNCTION is_administracao_geral_admin(user_email text)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    JOIN users u ON u.id = up.user_id
    WHERE u.email = user_email
      AND p.name = 'Administrador'
      AND g.name = 'Administração Geral'
  )
$$;