-- ============================================
-- PARTE 1: CORREÇÃO DE PERMISSÕES
-- ============================================

-- 1.1 Remover Allan e Cássia do grupo "Administrador Global"
DELETE FROM user_profiles 
WHERE user_id IN (
  SELECT id FROM users 
  WHERE email IN (
    'allan.amancio@academico.ifpb.edu.br',
    'cassia.albuquerque@academico.ifpb.edu.br'
  )
)
AND profile_id = 'c9b8dbcf-50ff-4bbc-92ee-678f782f818d';

-- 1.2 Adicionar Alysson como administrador do grupo "João Pessoa"
INSERT INTO user_profiles (user_id, profile_id)
VALUES (
  'd723b252-3ccb-4575-8599-5d92607fa811', -- Alysson
  '28d20e93-ba41-4929-95f3-bc23f44e38f1'  -- Perfil "Administradores" de João Pessoa
)
ON CONFLICT (user_id, profile_id) DO NOTHING;

-- ============================================
-- PARTE 2: SISTEMA DE VISIBILIDADE DE MENU
-- Apenas adicionar novos valores ao enum
-- ============================================

ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_dashboard';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_pei';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_users';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_groups';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_courses';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_pei_modules';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_reports';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_demands';
ALTER TYPE permission_type ADD VALUE IF NOT EXISTS 'menu_settings';