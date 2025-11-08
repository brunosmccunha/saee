-- ========================================
-- IMPLEMENTAÇÃO: TRIGGER BEFORE INSERT + RLS SELECT AJUSTADA
-- ========================================

-- Etapa 1: Criar função can_create_pei_v2 (se não existir)
CREATE OR REPLACE FUNCTION can_create_pei_v2(
  _user_email text,
  _course_id uuid,
  _paee_id uuid
)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_user_id uuid;
  v_group_id uuid;
BEGIN
  -- Buscar ID do usuário
  SELECT id INTO v_user_id FROM users WHERE email = _user_email;
  
  IF v_user_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- 1. Verificar se é admin global (Administração Geral)
  IF is_system_admin(_user_email) THEN
    RETURN true;
  END IF;
  
  -- 2. Verificar se é coordenador do curso
  IF EXISTS (
    SELECT 1 FROM courses 
    WHERE id = _course_id 
      AND coordenador_id = v_user_id
  ) THEN
    RETURN true;
  END IF;
  
  -- 3. Buscar grupo do curso através do PAEE
  SELECT c.group_id INTO v_group_id
  FROM paees pa
  JOIN user_bonds ub ON ub.user_id = pa.student_id AND ub.active = true
  JOIN courses c ON c.id = ub.course_id
  WHERE pa.id = _paee_id
  LIMIT 1;
  
  IF v_group_id IS NULL THEN
    RETURN false;
  END IF;
  
  -- 4. Verificar se é membro da CLAI do grupo
  IF user_has_profile_in_group(_user_email, v_group_id, 'CLAI') THEN
    RETURN true;
  END IF;
  
  -- 5. Verificar se é administrador do grupo
  IF user_has_profile_in_group(_user_email, v_group_id, 'Administradores') THEN
    RETURN true;
  END IF;
  
  RETURN false;
END;
$$;

-- Etapa 2: Criar função de validação para o trigger
CREATE OR REPLACE FUNCTION validate_pei_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Validar se usuário pode criar PEI neste curso
  IF NOT can_create_pei_v2(
    (auth.jwt() ->> 'email')::text,
    NEW.course_id,
    NEW.paee_id
  ) THEN
    RAISE EXCEPTION 'Você não tem permissão para criar PEI neste curso. Apenas coordenadores do curso, membros da CLAI ou administradores do grupo podem criar PEIs.';
  END IF;
  
  RETURN NEW;
END;
$$;

-- Etapa 3: Criar trigger BEFORE INSERT
DROP TRIGGER IF EXISTS validate_pei_insert_trigger ON peis;

CREATE TRIGGER validate_pei_insert_trigger
BEFORE INSERT ON peis
FOR EACH ROW
EXECUTE FUNCTION validate_pei_insert();

-- Etapa 4: Ajustar política RLS de SELECT
DROP POLICY IF EXISTS "Permitir visualização de PEIs autorizados" ON peis;

CREATE POLICY "Permitir visualização de PEIs autorizados"
ON peis
FOR SELECT
TO authenticated
USING (
  can_user_view_pei((auth.jwt() ->> 'email')::text, id)
  OR
  -- Permitir que criador veja PEI recém-criado
  created_by = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
  OR
  -- Permitir que coordenador veja PEI
  coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
);

-- ========================================
-- ARQUITETURA DE SEGURANÇA FINAL:
-- 1. RLS habilitado em todas as tabelas ✅
-- 2. Política de INSERT permissiva (WITH CHECK true) ✅
-- 3. TRIGGER BEFORE INSERT valida permissões via can_create_pei_v2() ✅
-- 4. Política de SELECT permite visualização imediata pelo criador ✅
-- 5. Constraints de schema garantem integridade ✅
-- ========================================