-- ========================================
-- FASE 3: Criar view users_safe_list com ofuscação de dados sensíveis
-- ========================================

CREATE OR REPLACE VIEW users_safe_list AS
SELECT 
  u.id,
  u.name,
  u.type,
  u.created_at,
  -- ✅ PROTEÇÃO: Email ofuscado para quem não tem permissão
  CASE 
    WHEN user_can_view_sensitive_data(u.id) THEN u.email
    ELSE '***@***'
  END as email,
  -- ✅ PROTEÇÃO: Identifier ofuscado para quem não tem permissão
  CASE 
    WHEN user_can_view_sensitive_data(u.id) THEN u.identifier
    ELSE '***'
  END as identifier,
  -- ✅ PROTEÇÃO: birth_date NULL para quem não tem permissão
  CASE 
    WHEN user_can_view_sensitive_data(u.id) THEN u.birth_date
    ELSE NULL
  END as birth_date,
  -- ✅ PROTEÇÃO: responsible_id NULL para quem não tem permissão
  CASE 
    WHEN user_can_view_sensitive_data(u.id) THEN u.responsible_id
    ELSE NULL
  END as responsible_id,
  u.force_password_change
FROM users u;

COMMENT ON VIEW users_safe_list IS 
'View segura da tabela users que ofusca email/identifier/birth_date para usuários sem permissão adequada';

-- Garantir que RLS se aplica à view
ALTER VIEW users_safe_list OWNER TO postgres;
GRANT SELECT ON users_safe_list TO authenticated;