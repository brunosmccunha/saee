-- ========================================
-- SOLUÇÃO HÍBRIDA: Funções de Verificação de Permissão (CORRIGIDA)
-- Permite acesso via user_roles OU user_profiles
-- ========================================

-- Função 1: Verificar se usuário tem permissão específica via user_profiles
CREATE OR REPLACE FUNCTION public.user_has_permission(p_user_id uuid, p_permission text)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN permissions perm ON perm.profile_id = up.profile_id
    WHERE up.user_id = p_user_id
      AND perm.permission::text = p_permission
  );
$$;

-- Função 2: Verificar se é admin por qualquer método (híbrida)
CREATE OR REPLACE FUNCTION public.is_admin_by_any_method(p_user_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    -- Método 1: Verificar via user_roles (sistema antigo)
    EXISTS (
      SELECT 1 FROM user_roles 
      WHERE user_id = p_user_id 
        AND role IN ('system_admin', 'clai_admin')
    )
    OR
    -- Método 2: Verificar via user_profiles (sistema novo)
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN groups g ON g.id = p.group_id
      WHERE up.user_id = p_user_id
        AND p.name IN ('Administrador', 'Administradores', 'CLAI')
        AND g.name = 'Administração Geral'
    );
$$;

-- Função 3: Verificar se usuário pode ver PAEEs (híbrida)
CREATE OR REPLACE FUNCTION public.user_can_view_paee(p_user_id uuid, p_paee_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    -- Admin por qualquer método
    is_admin_by_any_method(p_user_id)
    OR
    -- É o próprio estudante
    EXISTS (
      SELECT 1 FROM paees 
      WHERE id = p_paee_id AND student_id = p_user_id
    )
    OR
    -- É responsável legal do estudante menor
    EXISTS (
      SELECT 1 FROM paees pa
      JOIN users u ON u.id = pa.student_id
      WHERE pa.id = p_paee_id AND u.responsible_id = p_user_id
    )
    OR
    -- É coordenador de algum PEI do PAEE
    EXISTS (
      SELECT 1 FROM peis pei
      WHERE pei.paee_id = p_paee_id 
        AND pei.coordinator_id = p_user_id
    )
    OR
    -- É coordenador de curso relacionado ao PAEE via PEI
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN courses c ON c.id = pei.course_id
      WHERE pei.paee_id = p_paee_id 
        AND c.coordenador_id = p_user_id
    )
    OR
    -- É docente de alguma disciplina do PEI associado
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN pei_disciplines pd ON pd.pei_id = pei.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pei.paee_id = p_paee_id 
        AND ud.user_id = p_user_id
        AND ud.active = true
    );
$$;

-- Função 4: Verificar se usuário pode ver PEIs (híbrida)
CREATE OR REPLACE FUNCTION public.user_can_view_pei(p_user_id uuid, p_pei_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = 'public'
AS $$
  SELECT 
    -- Admin por qualquer método
    is_admin_by_any_method(p_user_id)
    OR
    -- É coordenador do PEI
    EXISTS (
      SELECT 1 FROM peis 
      WHERE id = p_pei_id AND coordinator_id = p_user_id
    )
    OR
    -- É coordenador do curso do PEI
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN courses c ON c.id = pei.course_id
      WHERE pei.id = p_pei_id AND c.coordenador_id = p_user_id
    )
    OR
    -- É o estudante do PAEE associado
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = p_pei_id AND pa.student_id = p_user_id
    )
    OR
    -- É responsável legal do estudante
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE pei.id = p_pei_id AND u.responsible_id = p_user_id
    )
    OR
    -- É docente de alguma disciplina do PEI
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pd.pei_id = p_pei_id 
        AND ud.user_id = p_user_id
        AND ud.active = true
    );
$$;

-- ========================================
-- Recriar políticas RLS para PAEEs usando funções híbridas
-- ========================================

DROP POLICY IF EXISTS "Users can view PAEEs" ON paees;
DROP POLICY IF EXISTS "Users can view their PAEEs" ON paees;
DROP POLICY IF EXISTS "Admins can view all PAEEs" ON paees;
DROP POLICY IF EXISTS "Users can view PAEEs they have access to" ON paees;
DROP POLICY IF EXISTS "Admins can insert PAEEs" ON paees;
DROP POLICY IF EXISTS "Authorized users can update PAEEs" ON paees;
DROP POLICY IF EXISTS "Admins can delete PAEEs" ON paees;

-- Política SELECT para PAEEs (híbrida)
CREATE POLICY "Users can view PAEEs they have access to"
ON paees
FOR SELECT
TO authenticated
USING (user_can_view_paee(auth.uid(), id));

-- Política INSERT para PAEEs (apenas admins)
CREATE POLICY "Admins can insert PAEEs"
ON paees
FOR INSERT
TO authenticated
WITH CHECK (is_admin_by_any_method(auth.uid()));

-- Política UPDATE para PAEEs (admins e coordenadores)
CREATE POLICY "Authorized users can update PAEEs"
ON paees
FOR UPDATE
TO authenticated
USING (
  is_admin_by_any_method(auth.uid())
  OR
  EXISTS (
    SELECT 1 FROM peis pei
    WHERE pei.paee_id = paees.id 
      AND pei.coordinator_id = auth.uid()
  )
  OR
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.paee_id = paees.id 
      AND c.coordenador_id = auth.uid()
  )
);

-- Política DELETE para PAEEs (apenas admins)
CREATE POLICY "Admins can delete PAEEs"
ON paees
FOR DELETE
TO authenticated
USING (is_admin_by_any_method(auth.uid()));

-- ========================================
-- Recriar políticas RLS para PEIs usando funções híbridas
-- ========================================

DROP POLICY IF EXISTS "Users can view PEIs" ON peis;
DROP POLICY IF EXISTS "Users can view their PEIs" ON peis;
DROP POLICY IF EXISTS "Admins can view all PEIs" ON peis;
DROP POLICY IF EXISTS "Users can view PEIs they have access to" ON peis;
DROP POLICY IF EXISTS "Admins can insert PEIs" ON peis;
DROP POLICY IF EXISTS "Authorized users can insert PEIs" ON peis;
DROP POLICY IF EXISTS "Admins can update PEIs" ON peis;
DROP POLICY IF EXISTS "Authorized users can update PEIs" ON peis;
DROP POLICY IF EXISTS "Admins can delete PEIs" ON peis;

-- Política SELECT para PEIs (híbrida)
CREATE POLICY "Users can view PEIs they have access to"
ON peis
FOR SELECT
TO authenticated
USING (user_can_view_pei(auth.uid(), id));

-- Política INSERT para PEIs (admins e coordenadores)
CREATE POLICY "Authorized users can insert PEIs"
ON peis
FOR INSERT
TO authenticated
WITH CHECK (
  is_admin_by_any_method(auth.uid())
  OR
  coordinator_id = auth.uid()
);

-- Política UPDATE para PEIs
CREATE POLICY "Authorized users can update PEIs"
ON peis
FOR UPDATE
TO authenticated
USING (
  is_admin_by_any_method(auth.uid())
  OR
  coordinator_id = auth.uid()
);

-- Política DELETE para PEIs (apenas admins)
CREATE POLICY "Admins can delete PEIs"
ON peis
FOR DELETE
TO authenticated
USING (is_admin_by_any_method(auth.uid()));

COMMENT ON FUNCTION user_has_permission IS 'Verifica se usuário tem permissão específica via user_profiles';
COMMENT ON FUNCTION is_admin_by_any_method IS 'Verifica se é admin via user_roles OU user_profiles (híbrida)';
COMMENT ON FUNCTION user_can_view_paee IS 'Verifica se usuário pode visualizar PAEE específico (híbrida)';
COMMENT ON FUNCTION user_can_view_pei IS 'Verifica se usuário pode visualizar PEI específico (híbrida)';