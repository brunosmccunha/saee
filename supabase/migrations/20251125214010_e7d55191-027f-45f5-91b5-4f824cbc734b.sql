-- =====================================================
-- FASE A: RLS para document_comments com Rollback Automático
-- =====================================================
-- Data: 2025-01-17
-- Objetivo: Proteger tabela document_comments com políticas RLS
-- Impacto: CommentsSection.tsx em PAEE/PEI/PEA/RAI
-- Rollback: Automático via EXCEPTION handler
-- =====================================================

DO $$
DECLARE
  v_policies_count INTEGER;
BEGIN
  RAISE NOTICE '[FASE A] Iniciando implementação de RLS em document_comments...';
  
  -- ==========================================
  -- PASSO 1: Habilitar RLS
  -- ==========================================
  RAISE NOTICE '[STEP 1/4] Habilitando RLS em document_comments...';
  ALTER TABLE document_comments ENABLE ROW LEVEL SECURITY;
  
  IF NOT (SELECT relrowsecurity FROM pg_class WHERE relname = 'document_comments') THEN
    RAISE EXCEPTION 'FALHA: RLS não foi habilitado em document_comments';
  END IF;
  RAISE NOTICE '[STEP 1/4] ✓ RLS habilitado com sucesso';
  
  -- ==========================================
  -- PASSO 2: Criar Política SELECT
  -- ==========================================
  RAISE NOTICE '[STEP 2/4] Criando política SELECT...';
  CREATE POLICY "users_view_accessible_comments"
  ON document_comments
  FOR SELECT
  USING (
    -- Admins veem tudo
    is_administracao_geral_admin(auth.uid())
    OR
    -- Usuários veem comentários de documentos que podem acessar
    (
      (document_type = 'paee' AND user_can_view_paee(document_id::uuid))
      OR
      (document_type = 'pei' AND user_can_view_pei(document_id::uuid, auth.uid()))
      OR
      (document_type = 'pea' AND user_can_view_pea(document_id::uuid))
      OR
      (document_type = 'rai' AND user_can_view_rai(document_id::uuid))
    )
    OR
    -- Usuários veem seus próprios comentários
    user_id = auth.uid()
  );
  RAISE NOTICE '[STEP 2/4] ✓ Política SELECT criada';
  
  -- ==========================================
  -- PASSO 3: Criar Política INSERT
  -- ==========================================
  RAISE NOTICE '[STEP 3/4] Criando política INSERT...';
  CREATE POLICY "users_insert_own_comments"
  ON document_comments
  FOR INSERT
  WITH CHECK (user_id = auth.uid());
  RAISE NOTICE '[STEP 3/4] ✓ Política INSERT criada';
  
  -- ==========================================
  -- PASSO 4: Criar Política DELETE
  -- ==========================================
  RAISE NOTICE '[STEP 4/4] Criando política DELETE...';
  CREATE POLICY "users_delete_own_or_admin_comments"
  ON document_comments
  FOR DELETE
  USING (
    user_id = auth.uid()
    OR
    is_administracao_geral_admin(auth.uid())
  );
  RAISE NOTICE '[STEP 4/4] ✓ Política DELETE criada';
  
  -- ==========================================
  -- VALIDAÇÃO INLINE: Verificar políticas
  -- ==========================================
  RAISE NOTICE '[VALIDAÇÃO] Verificando políticas criadas...';
  SELECT COUNT(*) INTO v_policies_count
  FROM pg_policies
  WHERE tablename = 'document_comments'
  AND schemaname = 'public'
  AND policyname IN (
    'users_view_accessible_comments',
    'users_insert_own_comments',
    'users_delete_own_or_admin_comments'
  );
  
  IF v_policies_count != 3 THEN
    RAISE EXCEPTION 'FALHA: Esperadas 3 políticas, encontradas %', v_policies_count;
  END IF;
  
  RAISE NOTICE '[VALIDAÇÃO] ✓ 3 políticas criadas com sucesso';
  RAISE NOTICE '[FASE A] ✅ Implementação concluída com sucesso!';
  RAISE NOTICE '[FASE A] Próximo passo: Validar CommentsSection.tsx em PAEE/PEI/PEA/RAI';

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '[ROLLBACK] ❌ Erro detectado: %', SQLERRM;
    RAISE NOTICE '[ROLLBACK] Removendo políticas criadas...';
    
    -- Remover políticas (se existirem)
    DROP POLICY IF EXISTS "users_view_accessible_comments" ON document_comments;
    DROP POLICY IF EXISTS "users_insert_own_comments" ON document_comments;
    DROP POLICY IF EXISTS "users_delete_own_or_admin_comments" ON document_comments;
    
    -- Desabilitar RLS
    ALTER TABLE document_comments DISABLE ROW LEVEL SECURITY;
    
    RAISE NOTICE '[ROLLBACK] ✓ Rollback completo executado';
    RAISE NOTICE '[ROLLBACK] Sistema restaurado ao estado anterior';
    
    -- Re-raise a exceção original
    RAISE;
END $$;