-- ========================================
-- CORREÇÃO DEFINITIVA: Eliminar Recursão Infinita nas Policies
-- ========================================

-- ========================================
-- PARTE 1: Criar tabela user_permissions_cache
-- ========================================

CREATE TABLE IF NOT EXISTS user_permissions_cache (
  user_id uuid PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
  permissions text[],
  is_system_admin boolean DEFAULT false,
  is_administracao_geral boolean DEFAULT false,
  updated_at timestamptz DEFAULT now()
);

-- Habilitar RLS
ALTER TABLE user_permissions_cache ENABLE ROW LEVEL SECURITY;

-- Policy para ver o próprio cache
CREATE POLICY user_permissions_cache_view_own
  ON user_permissions_cache
  FOR SELECT
  USING (user_id = auth.uid());

-- Policy para admins verem tudo (SEM RECURSÃO - usa user_roles_cache)
CREATE POLICY user_permissions_cache_admin_view_all
  ON user_permissions_cache
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
  );

-- Índice para performance
CREATE INDEX IF NOT EXISTS idx_user_permissions_cache_user_id ON user_permissions_cache(user_id);
CREATE INDEX IF NOT EXISTS idx_user_permissions_cache_updated_at ON user_permissions_cache(updated_at);

-- ========================================
-- PARTE 2: Corrigir policy users_select (SEM RECURSÃO)
-- ========================================

DROP POLICY IF EXISTS users_select ON users;

CREATE POLICY users_select
  ON users
  AS PERMISSIVE
  FOR SELECT
  USING (
    -- Ver próprios dados
    id = auth.uid()
    OR
    -- System admin via cache (SEM RECURSÃO)
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() 
        AND urc.is_system_admin = true
    )
    OR
    -- Membro da Administração Geral (DIRETO, SEM RECURSÃO)
    EXISTS (
      SELECT 1 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid()
        AND g.name = 'Administração Geral'
    )
    OR
    -- Coordenador do curso do usuário
    EXISTS (
      SELECT 1
      FROM user_bonds ub
      JOIN courses c ON c.id = ub.course_id
      WHERE ub.user_id = users.id
        AND c.coordenador_id = auth.uid()
    )
    OR
    -- Admin de grupo vendo usuários do mesmo grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = users.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE up_viewer.user_id = auth.uid()
        AND p_viewer.name = ANY (ARRAY['Administrador', 'Administradores', 'CLAI'])
        AND p_viewer.group_id = p_target.group_id
    )
    OR
    -- Responsável vendo menores sob sua tutela
    responsible_id = auth.uid()
  );

-- ========================================
-- PARTE 3: Corrigir TODAS as policies que usam is_administracao_geral_admin
-- ========================================

-- PAEES
DROP POLICY IF EXISTS admins_geral_view_all_paees ON paees;
CREATE POLICY admins_geral_view_all_paees
  ON paees
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- PEIS
DROP POLICY IF EXISTS admins_geral_view_all_peis ON peis;
CREATE POLICY admins_geral_view_all_peis
  ON peis
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- COURSES
DROP POLICY IF EXISTS admins_geral_view_all_courses ON courses;
CREATE POLICY admins_geral_view_all_courses
  ON courses
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- GROUPS
DROP POLICY IF EXISTS admins_geral_view_all_groups ON groups;
CREATE POLICY admins_geral_view_all_groups
  ON groups
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- DEMANDS
DROP POLICY IF EXISTS admins_geral_view_all_demands ON demands;
CREATE POLICY admins_geral_view_all_demands
  ON demands
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- DISCIPLINES
DROP POLICY IF EXISTS admins_geral_view_all_disciplines ON disciplines;
CREATE POLICY admins_geral_view_all_disciplines
  ON disciplines
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- PERMISSIONS
DROP POLICY IF EXISTS admins_geral_view_all_permissions ON permissions;
CREATE POLICY admins_geral_view_all_permissions
  ON permissions
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- PROFILES
DROP POLICY IF EXISTS admins_geral_view_all_profiles ON profiles;
CREATE POLICY admins_geral_view_all_profiles
  ON profiles
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- COURSE_DISCIPLINES
DROP POLICY IF EXISTS admins_geral_view_all_course_disciplines ON course_disciplines;
CREATE POLICY admins_geral_view_all_course_disciplines
  ON course_disciplines
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- COURSE_PERIODS
DROP POLICY IF EXISTS admins_geral_view_all_course_periods ON course_periods;
CREATE POLICY admins_geral_view_all_course_periods
  ON course_periods
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM user_roles_cache urc
      WHERE urc.user_id = auth.uid() AND urc.is_system_admin = true
    )
    OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = auth.uid() AND g.name = 'Administração Geral'
    )
  );

-- ========================================
-- PARTE 4: Corrigir função get_user_permissions_audit_report
-- ========================================

DROP FUNCTION IF EXISTS get_user_permissions_audit_report(uuid, text);

CREATE OR REPLACE FUNCTION get_user_permissions_audit_report(
  p_user_id uuid DEFAULT NULL,
  p_search text DEFAULT NULL
)
RETURNS TABLE (
  user_id uuid,
  user_email text,
  user_name text,
  user_type text,
  cached_permissions text[],
  actual_permissions text[],
  cached_is_system_admin boolean,
  actual_is_system_admin boolean,
  cached_is_administracao_geral boolean,
  actual_is_administracao_geral boolean,
  profile_count integer,
  group_count integer,
  has_inconsistency boolean,
  missing_cache boolean
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  WITH user_data AS (
    SELECT 
      u.id,
      u.email,
      u.name,
      u.type
    FROM users u
    WHERE (p_user_id IS NULL OR u.id = p_user_id)
      AND (p_search IS NULL OR u.email ILIKE '%' || p_search || '%' OR u.name ILIKE '%' || p_search || '%')
  ),
  cached_data AS (
    SELECT 
      upc.user_id,
      COALESCE(upc.permissions, ARRAY[]::text[]) as permissions,
      COALESCE(upc.is_system_admin, false) as is_system_admin,
      COALESCE(upc.is_administracao_geral, false) as is_administracao_geral
    FROM user_permissions_cache upc
  ),
  actual_data AS (
    SELECT 
      ud.id as user_id,
      COALESCE(array_agg(DISTINCT perm.permission::text), ARRAY[]::text[]) as permissions,
      COALESCE(bool_or(urc.is_system_admin), false) as is_system_admin,
      COALESCE(bool_or(
        EXISTS(
          SELECT 1 FROM user_profiles up2
          JOIN profiles p2 ON p2.id = up2.profile_id
          JOIN groups g2 ON g2.id = p2.group_id
          WHERE up2.user_id = ud.id AND g2.name = 'Administração Geral'
        )
      ), false) as is_administracao_geral
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.id
    LEFT JOIN permissions perm ON perm.profile_id = up.profile_id
    LEFT JOIN user_roles_cache urc ON urc.user_id = ud.id
    GROUP BY ud.id
  ),
  profile_counts AS (
    SELECT 
      ud.id as user_id,
      COUNT(DISTINCT up.profile_id) as profile_count,
      COUNT(DISTINCT p.group_id) as group_count
    FROM user_data ud
    LEFT JOIN user_profiles up ON up.user_id = ud.id
    LEFT JOIN profiles p ON p.id = up.profile_id
    GROUP BY ud.id
  )
  SELECT 
    ud.id,
    ud.email,
    ud.name,
    ud.type,
    COALESCE(cd.permissions, ARRAY[]::text[]),
    ad.permissions,
    COALESCE(cd.is_system_admin, false),
    ad.is_system_admin,
    COALESCE(cd.is_administracao_geral, false),
    ad.is_administracao_geral,
    pc.profile_count::integer,
    pc.group_count::integer,
    (
      cd.user_id IS NOT NULL AND (
        cd.permissions != ad.permissions OR
        cd.is_system_admin != ad.is_system_admin OR
        cd.is_administracao_geral != ad.is_administracao_geral
      )
    ) as has_inconsistency,
    (cd.user_id IS NULL) as missing_cache
  FROM user_data ud
  LEFT JOIN cached_data cd ON cd.user_id = ud.id
  JOIN actual_data ad ON ad.user_id = ud.id
  JOIN profile_counts pc ON pc.user_id = ud.id
  ORDER BY ud.email;
END;
$$;