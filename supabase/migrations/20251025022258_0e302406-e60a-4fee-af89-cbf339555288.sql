-- Marcar os 5 perfis padrão como sistema em todos os grupos (exceto Administração Geral)
UPDATE profiles 
SET is_system_profile = true 
WHERE name IN ('Administrador', 'CLAI', 'Coordenadores de Cursos', 'Estudantes', 'Professores')
AND group_id IN (
  SELECT id FROM groups WHERE name != 'Administração Geral'
);

-- Marcar o perfil Administrador da Administração Geral como sistema
UPDATE profiles 
SET is_system_profile = true 
WHERE name = 'Administrador' 
AND group_id = (SELECT id FROM groups WHERE name = 'Administração Geral' LIMIT 1);

-- Função para adicionar todas as permissões de menu a um perfil
CREATE OR REPLACE FUNCTION add_all_menu_permissions(target_profile_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  menu_permission text;
BEGIN
  FOREACH menu_permission IN ARRAY ARRAY[
    'menu_dashboard',
    'menu_pei',
    'menu_users',
    'menu_groups',
    'menu_courses',
    'menu_pei_modules',
    'menu_reports',
    'menu_demands',
    'menu_settings'
  ]
  LOOP
    INSERT INTO permissions (profile_id, permission)
    VALUES (target_profile_id, menu_permission::permission_type)
    ON CONFLICT DO NOTHING;
  END LOOP;
END;
$$;