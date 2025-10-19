-- Criar enum para tipos de perfil
CREATE TYPE profile_type AS ENUM ('student', 'staff');

-- Adicionar coluna profile_type na tabela profiles
ALTER TABLE profiles 
ADD COLUMN profile_type profile_type NOT NULL DEFAULT 'staff';

-- Atualizar perfis existentes chamados "Estudantes" para tipo 'student'
UPDATE profiles 
SET profile_type = 'student' 
WHERE LOWER(name) LIKE '%estudante%';