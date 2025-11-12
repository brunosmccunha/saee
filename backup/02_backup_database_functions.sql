-- ========================================
-- BACKUP DE FUNÇÕES DO BANCO DE DADOS
-- Data: Execute este script e salve o resultado
-- ========================================

SELECT 
  proname AS function_name,
  pg_get_functiondef(oid) AS definition
FROM pg_proc
WHERE pronamespace = 'public'::regnamespace
ORDER BY proname;

-- ========================================
-- Este script retorna a definição completa
-- de todas as funções do schema public
-- ========================================
