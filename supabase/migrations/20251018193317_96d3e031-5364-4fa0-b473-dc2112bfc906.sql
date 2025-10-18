-- Criar função auxiliar para adicionar todas as permissões de menu a um perfil
CREATE OR REPLACE FUNCTION add_all_menu_permissions(target_profile_id uuid)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = 'public'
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

-- Adicionar permissões de menu a todos os perfis "Administradores"
DO $$
DECLARE
  admin_profile RECORD;
BEGIN
  FOR admin_profile IN 
    SELECT id FROM profiles WHERE name = 'Administradores'
  LOOP
    PERFORM add_all_menu_permissions(admin_profile.id);
  END LOOP;
END $$;

-- Adicionar permissões básicas de menu para perfil "Professores"
INSERT INTO permissions (profile_id, permission)
SELECT 
  p.id,
  unnest(ARRAY[
    'menu_dashboard'::permission_type,
    'menu_pei'::permission_type,
    'menu_pei_modules'::permission_type,
    'menu_settings'::permission_type
  ])
FROM profiles p
WHERE p.name = 'Professores'
ON CONFLICT DO NOTHING;

-- Adicionar permissões básicas de menu para perfil "Estudantes"
INSERT INTO permissions (profile_id, permission)
SELECT 
  p.id,
  unnest(ARRAY[
    'menu_dashboard'::permission_type,
    'menu_settings'::permission_type
  ])
FROM profiles p
WHERE p.name = 'Estudantes'
ON CONFLICT DO NOTHING;