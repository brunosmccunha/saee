-- ===============================================
-- PLANO DE CORREÇÃO DE SEGURANÇA COMPLETO
-- ===============================================

-- ===============================================
-- FASE 2: CORRIGIR SECURITY DEFINER VIEWS
-- ===============================================
-- Converter 9 views para security_invoker = true

-- 1. activation_codes_safe_list
DROP VIEW IF EXISTS activation_codes_safe_list CASCADE;
CREATE VIEW activation_codes_safe_list 
WITH (security_invoker = true) AS
SELECT 
  ac.id,
  ac.user_id,
  ac.code_hash,
  ac.created_at,
  ac.expires_at,
  ac.used_at,
  ac.created_by,
  u.name as user_name,
  u.email as user_email,
  u.identifier as user_identifier,
  creator.name as created_by_name
FROM activation_codes ac
JOIN users u ON u.id = ac.user_id
LEFT JOIN users creator ON creator.id = ac.created_by;

-- 2. course_coordinators_safe_list
DROP VIEW IF EXISTS course_coordinators_safe_list CASCADE;
CREATE VIEW course_coordinators_safe_list 
WITH (security_invoker = true) AS
SELECT DISTINCT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE u.type = 'coordenador';

-- 3. deadline_alerts_view
DROP VIEW IF EXISTS deadline_alerts_view CASCADE;
CREATE VIEW deadline_alerts_view 
WITH (security_invoker = true) AS
SELECT 
  da.id,
  da.tipo,
  da.registro_id,
  da.prazo_vencimento,
  da.dias_ate_vencimento,
  da.status,
  da.responsavel_id,
  da.coordenador_id,
  da.criado_em,
  da.atualizado_em,
  r.name as responsavel_nome,
  r.email as responsavel_email,
  c.name as coordenador_nome,
  c.email as coordenador_email
FROM deadline_alerts da
LEFT JOIN users r ON r.id = da.responsavel_id
LEFT JOIN users c ON c.id = da.coordenador_id;

-- 4. minor_students_without_responsible_safe_list
DROP VIEW IF EXISTS minor_students_without_responsible_safe_list CASCADE;
CREATE VIEW minor_students_without_responsible_safe_list 
WITH (security_invoker = true) AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE u.type = 'estudante'
  AND u.responsible_id IS NULL
  AND EXTRACT(YEAR FROM AGE(CURRENT_DATE, u.birth_date)) < 18;

-- 5. module_contributors_safe_list
DROP VIEW IF EXISTS module_contributors_safe_list CASCADE;
CREATE VIEW module_contributors_safe_list 
WITH (security_invoker = true) AS
SELECT DISTINCT
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u;

-- 6. students_with_paee_safe_list
DROP VIEW IF EXISTS students_with_paee_safe_list CASCADE;
CREATE VIEW students_with_paee_safe_list 
WITH (security_invoker = true) AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change,
  p.id as paee_id,
  p.status as paee_status,
  p.authorization_status,
  p.group_id
FROM users u
INNER JOIN paees p ON p.student_id = u.id
WHERE u.type = 'estudante';

-- 7. teachers_safe_list
DROP VIEW IF EXISTS teachers_safe_list CASCADE;
CREATE VIEW teachers_safe_list 
WITH (security_invoker = true) AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u
WHERE u.type = 'docente';

-- 8. users_pending_activation
DROP VIEW IF EXISTS users_pending_activation CASCADE;
CREATE VIEW users_pending_activation 
WITH (security_invoker = true) AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change,
  ac.id as activation_code_id,
  ac.expires_at as code_expires_at,
  ac.created_at as code_created_at
FROM users u
LEFT JOIN activation_codes ac ON ac.user_id = u.id 
  AND ac.used_at IS NULL 
  AND ac.expires_at > now();

-- 9. users_safe_list
DROP VIEW IF EXISTS users_safe_list CASCADE;
CREATE VIEW users_safe_list 
WITH (security_invoker = true) AS
SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  u.birth_date,
  u.created_at,
  u.responsible_id,
  u.force_password_change
FROM users u;

-- ===============================================
-- FASE 3: ADICIONAR search_path ÀS FUNÇÕES
-- ===============================================

-- 1. log_performance
CREATE OR REPLACE FUNCTION log_performance(
  p_operation text,
  p_duration_ms integer,
  p_metadata jsonb DEFAULT '{}'::jsonb
)
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Função de logging - pode ser implementada conforme necessidade
  RAISE NOTICE 'Performance: % took %ms - %', p_operation, p_duration_ms, p_metadata;
END;
$$;

-- 2. notify_pei_created
CREATE OR REPLACE FUNCTION notify_pei_created()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  student_record RECORD;
  responsible_id uuid;
BEGIN
  -- Buscar informações do estudante
  SELECT u.name, u.responsible_id, p.group_id
  INTO student_record
  FROM users u
  JOIN paees p ON p.id = NEW.paee_id
  WHERE u.id = p.student_id;

  -- Notificar responsável se existir
  IF student_record.responsible_id IS NOT NULL THEN
    INSERT INTO notifications (user_id, title, message, type, document_type, document_id)
    VALUES (
      student_record.responsible_id,
      'Novo PEI Criado',
      'Um novo PEI foi criado para ' || student_record.name,
      'pei_created',
      'pei',
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$;

-- 3. notify_pei_updated
CREATE OR REPLACE FUNCTION notify_pei_updated()
RETURNS trigger
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  student_record RECORD;
  responsible_id uuid;
BEGIN
  -- Buscar informações do estudante
  SELECT u.name, u.responsible_id, p.group_id
  INTO student_record
  FROM users u
  JOIN paees p ON p.id = NEW.paee_id
  WHERE u.id = p.student_id;

  -- Notificar responsável se existir e se houve mudança real
  IF student_record.responsible_id IS NOT NULL AND (OLD.status IS DISTINCT FROM NEW.status) THEN
    INSERT INTO notifications (user_id, title, message, type, document_type, document_id)
    VALUES (
      student_record.responsible_id,
      'PEI Atualizado',
      'O PEI de ' || student_record.name || ' foi atualizado',
      'pei_updated',
      'pei',
      NEW.id
    );
  END IF;

  RETURN NEW;
END;
$$;

-- 4. refresh_recent_activity_summary
CREATE OR REPLACE FUNCTION refresh_recent_activity_summary()
RETURNS void
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Atualizar view materializada se existir
  IF EXISTS (
    SELECT 1 FROM pg_matviews 
    WHERE schemaname = 'public' 
    AND matviewname = 'recent_activity_summary'
  ) THEN
    REFRESH MATERIALIZED VIEW CONCURRENTLY recent_activity_summary;
  END IF;
END;
$$;

-- 5. validate_user_in_auth - ambas as sobrecargas
CREATE OR REPLACE FUNCTION validate_user_in_auth(user_uuid uuid)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  auth_user_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE id = user_uuid
  ) INTO auth_user_exists;
  
  RETURN auth_user_exists;
END;
$$;

CREATE OR REPLACE FUNCTION validate_user_in_auth(user_email_param text)
RETURNS boolean
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  auth_user_exists boolean;
BEGIN
  SELECT EXISTS (
    SELECT 1 FROM auth.users WHERE email = user_email_param
  ) INTO auth_user_exists;
  
  RETURN auth_user_exists;
END;
$$;

-- ===============================================
-- FASE 4: INVESTIGAR MATERIALIZED VIEWS
-- ===============================================

-- Criar função para listar materialized views com informações úteis
CREATE OR REPLACE FUNCTION get_materialized_views_info()
RETURNS TABLE (
  view_name name,
  definition text,
  has_indexes boolean,
  row_count bigint
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN QUERY
  SELECT 
    mv.matviewname::name,
    pg_get_viewdef(mv.matviewname::regclass)::text,
    EXISTS (
      SELECT 1 FROM pg_indexes 
      WHERE schemaname = 'public' 
      AND tablename = mv.matviewname
    )::boolean,
    (SELECT count(*) FROM pg_class WHERE relname = mv.matviewname)::bigint
  FROM pg_matviews mv
  WHERE mv.schemaname = 'public';
END;
$$;

-- ===============================================
-- COMENTÁRIOS DE CONFIRMAÇÃO
-- ===============================================

COMMENT ON VIEW activation_codes_safe_list IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW course_coordinators_safe_list IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW deadline_alerts_view IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW minor_students_without_responsible_safe_list IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW module_contributors_safe_list IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW students_with_paee_safe_list IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW teachers_safe_list IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW users_pending_activation IS '✅ FASE 2: security_invoker = true';
COMMENT ON VIEW users_safe_list IS '✅ FASE 2: security_invoker = true';

COMMENT ON FUNCTION log_performance IS '✅ FASE 3: search_path = public';
COMMENT ON FUNCTION notify_pei_created IS '✅ FASE 3: search_path = public';
COMMENT ON FUNCTION notify_pei_updated IS '✅ FASE 3: search_path = public';
COMMENT ON FUNCTION refresh_recent_activity_summary IS '✅ FASE 3: search_path = public';
COMMENT ON FUNCTION validate_user_in_auth(uuid) IS '✅ FASE 3: search_path = public';
COMMENT ON FUNCTION validate_user_in_auth(text) IS '✅ FASE 3: search_path = public';
COMMENT ON FUNCTION get_materialized_views_info IS '✅ FASE 4: função de investigação criada';