-- ============================================================================
-- FASE 2: ÍNDICES OTIMIZADOS
-- ============================================================================

-- Índice para acelerar verificação de admin de grupo
CREATE INDEX IF NOT EXISTS idx_user_profiles_group_admin 
ON user_profiles(user_id) 
INCLUDE (profile_id);

-- Índice para acelerar lookup de grupo do perfil
CREATE INDEX IF NOT EXISTS idx_profiles_group_name 
ON profiles(id, group_id, name);

-- Índice para acelerar consulta de responsáveis
CREATE INDEX IF NOT EXISTS idx_users_responsible 
ON users(responsible_id) 
WHERE responsible_id IS NOT NULL;


-- ============================================================================
-- FASE 3: FUNÇÃO OTIMIZADA PARA VISIBILIDADE DE USUÁRIOS
-- ============================================================================

-- Função que retorna os IDs de usuários visíveis para um determinado viewer
CREATE OR REPLACE FUNCTION get_visible_user_ids(viewer_id uuid)
RETURNS TABLE(user_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
AS $$
  -- Admin do sistema vê todos
  SELECT id FROM users WHERE is_system_admin(get_current_user_email())
  UNION
  -- Admin de grupo vê usuários do seu grupo
  SELECT DISTINCT up.user_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE user_is_group_admin(viewer_id, p.group_id)
  UNION
  -- Usuário vê a si mesmo
  SELECT viewer_id
  UNION
  -- Responsável vê seus menores
  SELECT id FROM users WHERE responsible_id = viewer_id
$$;

-- Remover TODAS as políticas antigas da tabela users
DO $$
DECLARE
    r RECORD;
BEGIN
    FOR r IN (SELECT policyname FROM pg_policies WHERE tablename = 'users' AND schemaname = 'public')
    LOOP
        EXECUTE 'DROP POLICY IF EXISTS "' || r.policyname || '" ON users';
    END LOOP;
END $$;

-- Criar novas políticas simplificadas
CREATE POLICY "users_view_allowed" ON users
  FOR SELECT
  USING (id IN (SELECT user_id FROM get_visible_user_ids(auth.uid())));

CREATE POLICY "users_manage_allowed" ON users
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    id IN (SELECT user_id FROM get_visible_user_ids(auth.uid()))
  )
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = users.id
        AND user_is_group_admin(auth.uid(), p.group_id)
    )
  );


-- ============================================================================
-- FASE 4: VIEW MATERIALIZADA PARA ATIVIDADES RECENTES
-- ============================================================================

-- Remover view antiga se existir
DROP MATERIALIZED VIEW IF EXISTS recent_activity_summary CASCADE;

-- Criar view materializada para cache de atividades recentes
CREATE MATERIALIZED VIEW recent_activity_summary AS
SELECT 
  'paee' as type,
  id,
  created_at,
  status,
  NULL::text as name,
  NULL::text as user_type
FROM paees
WHERE created_at > NOW() - INTERVAL '30 days'
UNION ALL
SELECT 
  'pei' as type,
  id,
  created_at,
  status,
  NULL::text as name,
  NULL::text as user_type
FROM peis
WHERE created_at > NOW() - INTERVAL '30 days'
UNION ALL
SELECT 
  'user' as type,
  id,
  created_at,
  NULL::text as status,
  name,
  type as user_type
FROM users
WHERE created_at > NOW() - INTERVAL '30 days'
ORDER BY created_at DESC
LIMIT 300;

-- Criar índice na view materializada
CREATE INDEX idx_recent_activity_created_at 
ON recent_activity_summary(created_at DESC);

-- Criar função para refresh automático da view
CREATE OR REPLACE FUNCTION refresh_recent_activity_summary()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  REFRESH MATERIALIZED VIEW CONCURRENTLY recent_activity_summary;
END;
$$;


-- ============================================================================
-- FASE 5: TABELA DE MONITORAMENTO DE PERFORMANCE
-- ============================================================================

-- Tabela para logs de performance
CREATE TABLE IF NOT EXISTS performance_logs (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  operation text NOT NULL,
  duration_ms integer NOT NULL,
  user_id uuid,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp with time zone DEFAULT now()
);

-- Índices para análise de performance
CREATE INDEX IF NOT EXISTS idx_performance_logs_operation 
ON performance_logs(operation, created_at DESC);

CREATE INDEX IF NOT EXISTS idx_performance_logs_slow 
ON performance_logs(duration_ms DESC) 
WHERE duration_ms > 1000;

-- RLS para performance_logs (apenas admins)
ALTER TABLE performance_logs ENABLE ROW LEVEL SECURITY;

DROP POLICY IF EXISTS "admins_view_performance_logs" ON performance_logs;
DROP POLICY IF EXISTS "system_insert_performance_logs" ON performance_logs;

CREATE POLICY "admins_view_performance_logs" ON performance_logs
  FOR SELECT
  USING (is_system_admin(get_current_user_email()));

CREATE POLICY "system_insert_performance_logs" ON performance_logs
  FOR INSERT
  WITH CHECK (true);

-- Função helper para log de performance
CREATE OR REPLACE FUNCTION log_performance(
  p_operation text,
  p_duration_ms integer,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
AS $$
BEGIN
  INSERT INTO performance_logs (operation, duration_ms, user_id, metadata)
  VALUES (p_operation, p_duration_ms, auth.uid(), p_metadata);
END;
$$;