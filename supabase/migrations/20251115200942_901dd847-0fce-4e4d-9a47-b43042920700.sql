-- ====================================================================
-- CONSOLIDAÇÃO E OTIMIZAÇÃO DE POLÍTICAS RLS
-- Tabelas: paee_modules, paee_authorization_history
-- Objetivo: Resolver erros 500 por excesso de policies
-- ====================================================================

-- ====================================================================
-- 1. PAEE_MODULES - Consolidar 6 políticas em 1
-- ====================================================================

-- Remover todas as políticas existentes de paee_modules
DROP POLICY IF EXISTS "Admins acesso total aos módulos PAEE" ON paee_modules;
DROP POLICY IF EXISTS "Admins de grupo podem gerenciar módulos PAEE" ON paee_modules;
DROP POLICY IF EXISTS "CLAI acesso total ao grupo - paee_modules" ON paee_modules;
DROP POLICY IF EXISTS "Coordenadores podem gerenciar módulos PAEE do curso" ON paee_modules;
DROP POLICY IF EXISTS "Estudantes podem ver seus próprios módulos PAEE" ON paee_modules;
DROP POLICY IF EXISTS "Professores podem gerenciar módulos PAEE de suas disciplinas" ON paee_modules;

-- Criar política unificada para paee_modules
CREATE POLICY "unified_paee_modules_access" ON paee_modules
FOR ALL
USING (
  -- System admins têm acesso total
  is_system_admin(auth.uid())
  OR
  -- Verificar uma única vez o group_id do PAEE e aplicar todas as regras
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_modules.paee_id
    AND (
      -- Estudante dono do PAEE
      pa.student_id = auth.uid()
      OR
      -- Admins do grupo
      user_is_group_admin(auth.uid(), pa.group_id)
      OR
      -- CLAI do grupo
      EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
      OR
      -- Coordenadores do curso do PEI
      EXISTS (
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
      OR
      -- Professores das disciplinas do PEI
      EXISTS (
        SELECT 1 FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pei.paee_id = pa.id
        AND pea.teacher_id = auth.uid()
      )
    )
  )
)
WITH CHECK (
  -- System admins podem inserir/atualizar
  is_system_admin(auth.uid())
  OR
  -- Verificar permissões de escrita
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_modules.paee_id
    AND (
      -- Admins do grupo
      user_is_group_admin(auth.uid(), pa.group_id)
      OR
      -- CLAI do grupo
      EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
      OR
      -- Coordenadores do curso
      EXISTS (
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
      OR
      -- Professores das disciplinas
      EXISTS (
        SELECT 1 FROM peis pei
        JOIN pei_disciplines pd ON pd.pei_id = pei.id
        JOIN peas pea ON pea.pei_discipline_id = pd.id
        WHERE pei.paee_id = pa.id
        AND pea.teacher_id = auth.uid()
      )
    )
  )
);

-- ====================================================================
-- 2. PAEE_AUTHORIZATION_HISTORY - Consolidar políticas
-- ====================================================================

-- Remover políticas existentes
DROP POLICY IF EXISTS "deny_anonymous_edit_history" ON paee_authorization_history;
DROP POLICY IF EXISTS "involved_parties_view_auth_history" ON paee_authorization_history;

-- Política de bloqueio para modificações (apenas leitura)
CREATE POLICY "block_anon_auth_history" ON paee_authorization_history
FOR ALL
USING (auth.uid() IS NOT NULL)
WITH CHECK (false); -- Ninguém pode inserir/atualizar diretamente

-- Política unificada de leitura
CREATE POLICY "unified_auth_history_access" ON paee_authorization_history
FOR SELECT
USING (
  -- System admins
  is_system_admin(auth.uid())
  OR
  -- Quem autorizou
  authorized_by = auth.uid()
  OR
  -- Verificar uma única vez o PAEE e aplicar todas as regras
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = paee_authorization_history.paee_id
    AND (
      -- Estudante dono do PAEE
      pa.student_id = auth.uid()
      OR
      -- Responsável do estudante
      EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = pa.student_id
        AND u.responsible_id = auth.uid()
      )
      OR
      -- Admins do grupo ou CLAI
      user_is_group_admin(auth.uid(), pa.group_id)
      OR
      EXISTS (
        SELECT 1 FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = auth.uid()
        AND p.name = 'CLAI'
        AND p.group_id = pa.group_id
      )
      OR
      -- Coordenadores do curso
      EXISTS (
        SELECT 1 FROM peis pei
        JOIN courses c ON c.id = pei.course_id
        WHERE pei.paee_id = pa.id
        AND c.coordenador_id = auth.uid()
      )
    )
  )
);

-- ====================================================================
-- COMENTÁRIOS
-- ====================================================================

COMMENT ON POLICY "unified_paee_modules_access" ON paee_modules IS 
'Política consolidada que substitui 6 políticas anteriores. Otimizada para reduzir queries ao banco.';

COMMENT ON POLICY "unified_auth_history_access" ON paee_authorization_history IS 
'Política consolidada de leitura para histórico de autorizações. Apenas leitura permitida.';