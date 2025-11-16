-- ========================================
-- CORREÇÃO DEFINITIVA: PAEE INSERT via TRIGGER
-- Problema: RLS WITH CHECK não consegue acessar NEW.group_id em INSERT
-- Solução: Trigger BEFORE INSERT valida permissões e preenche dados
-- ========================================

-- 1. Criar função de validação do trigger
CREATE OR REPLACE FUNCTION public.validate_paee_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student_group_id UUID;
  v_can_insert BOOLEAN;
BEGIN
  -- 1. Buscar group_id do estudante
  SELECT group_id INTO v_student_group_id
  FROM users
  WHERE id = NEW.student_id;
  
  IF v_student_group_id IS NULL THEN
    RAISE EXCEPTION 'Estudante não encontrado ou sem grupo definido';
  END IF;
  
  -- 2. Se group_id não foi fornecido, usar o do estudante
  IF NEW.group_id IS NULL THEN
    NEW.group_id := v_student_group_id;
  END IF;
  
  -- 3. Validar que group_id corresponde ao do estudante
  IF NEW.group_id != v_student_group_id THEN
    RAISE EXCEPTION 'PAEE só pode ser criado no grupo do estudante';
  END IF;
  
  -- 4. Validar permissões do usuário
  v_can_insert := (
    is_system_admin(auth.uid()) 
    OR 
    user_is_group_admin(auth.uid(), NEW.group_id)
  );
  
  IF NOT v_can_insert THEN
    RAISE EXCEPTION 'Usuário não tem permissão para criar PAEE neste grupo';
  END IF;
  
  -- 5. Definir created_by se não foi fornecido
  IF NEW.created_by IS NULL THEN
    NEW.created_by := auth.uid();
  END IF;
  
  RAISE LOG 'validate_paee_insert: PAEE validado com sucesso para estudante % no grupo %', 
    NEW.student_id, NEW.group_id;
  
  RETURN NEW;
END;
$$;

-- 2. Criar/recriar o trigger
DROP TRIGGER IF EXISTS trigger_validate_paee_insert ON paees;

CREATE TRIGGER trigger_validate_paee_insert
  BEFORE INSERT ON paees
  FOR EACH ROW
  EXECUTE FUNCTION validate_paee_insert();

-- 3. Simplificar a policy RLS (trigger já faz todas as validações)
DROP POLICY IF EXISTS paees_insert_with_permission ON paees;

CREATE POLICY paees_insert_with_permission ON paees
  FOR INSERT
  TO authenticated
  WITH CHECK (true);