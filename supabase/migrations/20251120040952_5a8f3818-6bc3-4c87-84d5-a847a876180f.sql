-- ==========================================
-- PASSO 2: Inserir permissões PEA/RAI nos perfis
-- ==========================================

-- 1. Adicionar permissões PEA/RAI e menu_disciplines para perfil Professores de TODOS os grupos
INSERT INTO permissions (profile_id, permission)
SELECT 
  p.id,
  perm.permission::permission_type
FROM profiles p
CROSS JOIN (
  SELECT unnest(ARRAY[
    'view_pea',
    'add_pea',
    'edit_pea',
    'view_rai',
    'add_rai',
    'edit_rai',
    'menu_disciplines',
    'menu_pei',
    'menu_reports',
    'view_dashboard'
  ]) as permission
) perm
WHERE p.name = 'Professores'
ON CONFLICT (profile_id, permission) DO NOTHING;

-- 2. Adicionar permissões de edição de PAEE/PEI para Professores
INSERT INTO permissions (profile_id, permission)
SELECT 
  p.id,
  perm.permission::permission_type
FROM profiles p
CROSS JOIN (
  SELECT unnest(ARRAY[
    'edit_pei',
    'edit_paee',
    'view_course',
    'view_report',
    'generate_report'
  ]) as permission
) perm
WHERE p.name = 'Professores'
ON CONFLICT (profile_id, permission) DO NOTHING;

-- 3. Adicionar todas as permissões PEA/RAI para CLAI e Administradores
INSERT INTO permissions (profile_id, permission)
SELECT 
  p.id,
  perm.permission::permission_type
FROM profiles p
CROSS JOIN (
  SELECT unnest(ARRAY[
    'view_pea',
    'add_pea',
    'edit_pea',
    'delete_pea',
    'view_rai',
    'add_rai',
    'edit_rai',
    'delete_rai',
    'menu_disciplines'
  ]) as permission
) perm
WHERE p.name IN ('CLAI', 'Administradores')
ON CONFLICT (profile_id, permission) DO NOTHING;

-- 4. Adicionar comentário informativo
COMMENT ON TABLE permissions IS 
  'Permissões incluem: PEI, PAEE, PEA (add, edit, delete, view), RAI (add, edit, delete, view) e menus específicos';

-- 5. Verificar permissões dos Professores
DO $$
DECLARE
  prof_count INTEGER;
BEGIN
  SELECT COUNT(DISTINCT p.id) INTO prof_count
  FROM profiles p
  JOIN permissions perm ON perm.profile_id = p.id
  WHERE p.name = 'Professores'
    AND perm.permission::text IN ('view_pea', 'edit_pea', 'view_rai', 'edit_rai', 'menu_disciplines');
  
  RAISE NOTICE 'Perfis "Professores" com permissões PEA/RAI atualizadas: %', prof_count;
END $$;