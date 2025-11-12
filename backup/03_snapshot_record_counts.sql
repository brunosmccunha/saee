-- ========================================
-- SNAPSHOT DE CONTAGEM DE REGISTROS
-- Data: Execute este script e salve o resultado
-- Use para validar após rollback
-- ========================================

SELECT 
  'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 'groups', COUNT(*) FROM groups
UNION ALL
SELECT 'profiles', COUNT(*) FROM profiles
UNION ALL
SELECT 'permissions', COUNT(*) FROM permissions
UNION ALL
SELECT 'user_profiles', COUNT(*) FROM user_profiles
UNION ALL
SELECT 'paees', COUNT(*) FROM paees
UNION ALL
SELECT 'peis', COUNT(*) FROM peis
UNION ALL
SELECT 'pei_modules', COUNT(*) FROM pei_modules
UNION ALL
SELECT 'pei_disciplines', COUNT(*) FROM pei_disciplines
UNION ALL
SELECT 'peas', COUNT(*) FROM peas
UNION ALL
SELECT 'pea_modules', COUNT(*) FROM pea_modules
UNION ALL
SELECT 'rais', COUNT(*) FROM rais
UNION ALL
SELECT 'rai_modules', COUNT(*) FROM rai_modules
UNION ALL
SELECT 'courses', COUNT(*) FROM courses
UNION ALL
SELECT 'course_years', COUNT(*) FROM course_years
UNION ALL
SELECT 'course_semesters', COUNT(*) FROM course_semesters
UNION ALL
SELECT 'course_periods', COUNT(*) FROM course_periods
UNION ALL
SELECT 'course_disciplines', COUNT(*) FROM course_disciplines
UNION ALL
SELECT 'disciplines', COUNT(*) FROM disciplines
UNION ALL
SELECT 'user_disciplines', COUNT(*) FROM user_disciplines
UNION ALL
SELECT 'user_bonds', COUNT(*) FROM user_bonds
UNION ALL
SELECT 'notifications', COUNT(*) FROM notifications
UNION ALL
SELECT 'document_comments', COUNT(*) FROM document_comments
UNION ALL
SELECT 'paee_authorization_requests', COUNT(*) FROM paee_authorization_requests
UNION ALL
SELECT 'paee_authorization_history', COUNT(*) FROM paee_authorization_history
UNION ALL
SELECT 'paee_modules', COUNT(*) FROM paee_modules
UNION ALL
SELECT 'deadline_alerts', COUNT(*) FROM deadline_alerts
UNION ALL
SELECT 'audit_logs', COUNT(*) FROM audit_logs
ORDER BY table_name;

-- ========================================
-- Salvar resultado em arquivo TXT
-- Nome sugerido: snapshot_counts_YYYYMMDD.txt
-- ========================================
