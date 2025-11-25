-- =====================================================
-- FASE B: RLS SELECT para paee_authorization_requests com Rollback Automático
-- =====================================================
-- Data: 2025-01-25
-- Objetivo: Restaurar política SELECT removida em nov/2025
-- Impacto: Module6Form.tsx, useAuthorizationRequests.ts
-- Rollback: Automático via EXCEPTION handler
-- =====================================================

DO $$
DECLARE
  v_policies_count INTEGER;
  v_rls_enabled BOOLEAN;
BEGIN
  RAISE NOTICE '[FASE B] Iniciando restauração de política RLS em paee_authorization_requests...';
  
  -- ==========================================
  -- PASSO 1: Verificar RLS (já deve estar habilitado)
  -- ==========================================
  RAISE NOTICE '[STEP 1/3] Verificando RLS...';
  SELECT relrowsecurity INTO v_rls_enabled 
  FROM pg_class 
  WHERE relname = 'paee_authorization_requests';
  
  IF NOT v_rls_enabled THEN
    RAISE EXCEPTION 'FALHA: RLS não está habilitado em paee_authorization_requests';
  END IF;
  RAISE NOTICE '[STEP 1/3] ✓ RLS já habilitado';
  
  -- ==========================================
  -- PASSO 2: Criar Política SELECT
  -- ==========================================
  RAISE NOTICE '[STEP 2/3] Criando política SELECT...';
  CREATE POLICY "users_view_related_auth_requests"
  ON paee_authorization_requests
  FOR SELECT
  USING (
    -- Administradores/CLAI veem tudo
    is_administracao_geral_admin(auth.uid())
    OR
    -- Quem solicitou
    requested_by = auth.uid()
    OR
    -- Responsável pelo estudante
    EXISTS (
      SELECT 1 FROM paees p
      JOIN users u ON u.id = p.student_id
      WHERE p.id = paee_authorization_requests.paee_id 
      AND u.responsible_id = auth.uid()
    )
    OR
    -- Estudante adulto vê próprias solicitações
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = paee_authorization_requests.paee_id 
      AND p.student_id = auth.uid()
    )
    OR
    -- Quem respondeu
    responded_by = auth.uid()
    OR
    -- Quem confirmou
    confirmed_by = auth.uid()
    OR
    -- Quem cancelou
    cancelled_by = auth.uid()
  );
  RAISE NOTICE '[STEP 2/3] ✓ Política SELECT criada';
  
  -- ==========================================
  -- PASSO 3: VALIDAÇÃO INLINE
  -- ==========================================
  RAISE NOTICE '[STEP 3/3] Validando política criada...';
  SELECT COUNT(*) INTO v_policies_count
  FROM pg_policies
  WHERE tablename = 'paee_authorization_requests'
  AND schemaname = 'public'
  AND policyname = 'users_view_related_auth_requests';
  
  IF v_policies_count != 1 THEN
    RAISE EXCEPTION 'FALHA: Esperada 1 política, encontradas %', v_policies_count;
  END IF;
  
  RAISE NOTICE '[STEP 3/3] ✓ Política validada com sucesso';
  RAISE NOTICE '[FASE B] ✅ Implementação concluída com sucesso!';
  RAISE NOTICE '[FASE B] Próximo passo: Testar Module6Form.tsx em PAEE';

EXCEPTION
  WHEN OTHERS THEN
    RAISE NOTICE '[ROLLBACK] ❌ Erro detectado: %', SQLERRM;
    RAISE NOTICE '[ROLLBACK] Removendo política criada...';
    
    -- Remover política (se existir)
    DROP POLICY IF EXISTS "users_view_related_auth_requests" ON paee_authorization_requests;
    
    RAISE NOTICE '[ROLLBACK] ✓ Rollback completo executado';
    RAISE NOTICE '[ROLLBACK] Sistema restaurado ao estado anterior';
    
    -- Re-raise a exceção original
    RAISE;
END $$;