-- ========================================
-- BACKUP DE POLÍTICAS RLS ATUAIS
-- Data: Execute este script e salve o resultado
-- ========================================

SELECT 
  schemaname,
  tablename,
  policyname,
  permissive,
  roles,
  cmd,
  qual,
  with_check
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ========================================
-- Para restaurar uma política, use:
-- CREATE POLICY "nome_politica" ON schema.tabela
-- FOR [SELECT|INSERT|UPDATE|DELETE|ALL]
-- TO [role]
-- USING (expressão_qual)
-- WITH CHECK (expressão_with_check);
-- ========================================
