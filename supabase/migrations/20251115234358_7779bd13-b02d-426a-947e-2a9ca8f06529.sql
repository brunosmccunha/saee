-- ========================================
-- CORREÇÃO FINAL: Consolidar Políticas RLS de INSERT em PAEES
-- Objetivo: Eliminar conflitos entre múltiplas políticas INSERT
-- ========================================

-- 1. DROPAR TODAS as políticas INSERT conflitantes
DROP POLICY IF EXISTS "unified_paees_insert" ON paees;
DROP POLICY IF EXISTS "paees_insert_policy" ON paees;

-- 2. CRIAR UMA ÚNICA política INSERT consolidada e clara
CREATE POLICY "paees_insert_unified" ON paees
FOR INSERT 
TO authenticated
WITH CHECK (
  -- ✅ Admins do sistema podem criar PAEE em qualquer grupo
  is_system_admin(auth.uid())
  
  -- ✅ OU usuário tem perfil CLAI ou Administradores no grupo do PAEE sendo criado
  OR EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = paees.group_id  -- Valida contra o group_id da linha sendo inserida
      AND p.name IN ('CLAI', 'Administradores')
  )
);

-- 3. Adicionar comentário explicativo
COMMENT ON POLICY "paees_insert_unified" ON paees IS 
'Política consolidada de INSERT: permite criação de PAEE para admins do sistema 
ou usuários com perfil CLAI/Administradores no grupo correto';

-- 4. Verificar que agora só existe UMA política INSERT
DO $$
DECLARE
  policy_count INTEGER;
BEGIN
  SELECT COUNT(*) INTO policy_count
  FROM pg_policies 
  WHERE tablename = 'paees' 
    AND cmd = 'INSERT';
  
  RAISE NOTICE 'Total de políticas INSERT em paees: %', policy_count;
  
  IF policy_count != 1 THEN
    RAISE WARNING 'Esperava-se 1 política INSERT, mas encontrou %', policy_count;
  END IF;
END $$;