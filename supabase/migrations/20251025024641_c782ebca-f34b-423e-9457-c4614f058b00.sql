-- Corrigir perfis "Administradores" que não estão marcados como sistema
UPDATE profiles 
SET is_system_profile = true 
WHERE name = 'Administrador' 
AND is_system_profile = false;