-- ============================================
-- LIMPAR POLÍTICAS DUPLICADAS E DESNECESSÁRIAS
-- ============================================

-- ========================================
-- 1. REMOVER POLÍTICAS DUPLICADAS EM PEIS
-- ========================================

DROP POLICY IF EXISTS "Coordinators can manage their own peis" ON peis;
DROP POLICY IF EXISTS "Coordinators can view peis in their courses" ON peis;
DROP POLICY IF EXISTS "System admins can manage peis" ON peis;
DROP POLICY IF EXISTS "Teachers can view peis for disciplines they teach" ON peis;
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários autorizados podem criar PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários autorizados podem deletar PEIs" ON peis;
DROP POLICY IF EXISTS "Usuários podem ver PEIs com acesso" ON peis;

-- ========================================
-- 2. REMOVER POLÍTICAS DUPLICADAS EM PEAS
-- ========================================

DROP POLICY IF EXISTS "Estudantes podem ver seus próprios PEAs" ON peas;

-- ========================================
-- 3. REMOVER POLÍTICAS DUPLICADAS EM RAIS
-- ========================================

DROP POLICY IF EXISTS "Estudantes podem ver seus próprios RAIs" ON rais;

-- ========================================
-- 4. REMOVER FUNÇÕES SECURITY DEFINER PROBLEMÁTICAS
-- ========================================

DROP FUNCTION IF EXISTS public.user_is_responsible_for_pei(text, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pei_by_paee_group(text, uuid);