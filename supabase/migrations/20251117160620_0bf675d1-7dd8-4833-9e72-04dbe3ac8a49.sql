-- ========================================
-- CORREÇÃO: Política RLS de paee_authorization_requests
-- 
-- PROBLEMA: Responsáveis e estudantes maiores não conseguiam ver
-- solicitações de autorização para criação de PEI
--
-- SOLUÇÃO: Adicionar condições para:
-- - Responsáveis verem solicitações dos filhos menores
-- - Estudantes maiores verem suas próprias solicitações
-- ========================================

-- Dropar política incompleta
DROP POLICY IF EXISTS paee_authorization_select_policy ON paee_authorization_requests;

-- Criar política completa e corrigida
CREATE POLICY paee_authorization_select_policy ON paee_authorization_requests
  FOR SELECT
  USING (
    -- Admins veem tudo
    is_system_admin(auth.uid()) 
    OR 
    -- Quem criou a solicitação vê
    (requested_by = auth.uid())
    OR 
    -- Quem respondeu vê
    (responded_by = auth.uid())
    OR 
    -- ✅ NOVO: Responsáveis veem solicitações dos filhos menores
    (
      EXISTS (
        SELECT 1 FROM paees pa
        JOIN users u ON u.id = pa.student_id
        WHERE pa.id = paee_authorization_requests.paee_id
        AND u.responsible_id = auth.uid()
      )
    )
    OR 
    -- ✅ NOVO: Estudantes maiores veem suas próprias solicitações
    (
      EXISTS (
        SELECT 1 FROM paees pa
        WHERE pa.id = paee_authorization_requests.paee_id
        AND pa.student_id = auth.uid()
      )
    )
  );

-- Comentário para auditoria
COMMENT ON POLICY paee_authorization_select_policy ON paee_authorization_requests IS 
'Permite que admins, criadores, respondentes, responsáveis de menores e estudantes maiores vejam solicitações de autorização';