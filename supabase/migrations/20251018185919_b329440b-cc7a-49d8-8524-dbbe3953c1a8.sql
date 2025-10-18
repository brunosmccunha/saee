-- Corrigir o nome do perfil de "Administrador" para "Administradores" 
-- para que as funções RLS is_global_admin() e is_group_admin() funcionem corretamente

UPDATE profiles 
SET name = 'Administradores' 
WHERE name = 'Administrador';