-- Adicionar permissões aos perfis CLAI e Administradores (não para Coordenadores de Cursos)
INSERT INTO permissions (profile_id, permission)
SELECT p.id, 'add_paee'::permission_type
FROM profiles p
WHERE p.name IN ('CLAI', 'Administradores', 'Administrador')
  AND NOT EXISTS (
    SELECT 1 FROM permissions 
    WHERE profile_id = p.id AND permission = 'add_paee'
  );

INSERT INTO permissions (profile_id, permission)
SELECT p.id, 'edit_paee'::permission_type
FROM profiles p
WHERE p.name IN ('CLAI', 'Administradores', 'Administrador')
  AND NOT EXISTS (
    SELECT 1 FROM permissions 
    WHERE profile_id = p.id AND permission = 'edit_paee'
  );

INSERT INTO permissions (profile_id, permission)
SELECT p.id, 'delete_paee'::permission_type
FROM profiles p
WHERE p.name IN ('CLAI', 'Administradores', 'Administrador')
  AND NOT EXISTS (
    SELECT 1 FROM permissions 
    WHERE profile_id = p.id AND permission = 'delete_paee'
  );

-- Adicionar view_paee para todos que já têm view_pei
INSERT INTO permissions (profile_id, permission)
SELECT DISTINCT profile_id, 'view_paee'::permission_type
FROM permissions
WHERE permission = 'view_pei'
  AND NOT EXISTS (
    SELECT 1 FROM permissions perm2
    WHERE perm2.profile_id = permissions.profile_id 
      AND perm2.permission = 'view_paee'
  );