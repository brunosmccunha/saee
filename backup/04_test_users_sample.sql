-- ========================================
-- LISTA DE USUÁRIOS PARA TESTES PÓS-MIGRAÇÃO
-- Data: Execute este script e salve o resultado
-- ========================================

SELECT 
  u.id,
  u.name,
  u.email,
  u.type,
  u.identifier,
  (SELECT COUNT(*) FROM user_profiles up WHERE up.user_id = u.id) AS profile_count,
  (
    SELECT array_agg(g.name || ' > ' || p.name ORDER BY g.name, p.name) 
    FROM user_profiles up 
    JOIN profiles p ON p.id = up.profile_id 
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = u.id
  ) AS group_profiles,
  (
    SELECT COUNT(*) FROM user_bonds ub WHERE ub.user_id = u.id AND ub.active = true
  ) AS active_bonds
FROM users u
ORDER BY 
  u.type,
  u.name
LIMIT 50;

-- ========================================
-- Use estes usuários para testar:
-- 1. Login de cada tipo
-- 2. Acesso aos recursos permitidos
-- 3. Bloqueio de recursos não permitidos
-- ========================================
