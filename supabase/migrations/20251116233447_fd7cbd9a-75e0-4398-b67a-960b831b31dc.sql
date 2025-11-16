-- Corrigir trigger de validação do PAEE
-- O problema é que estava buscando group_id diretamente da tabela users
-- Mas users não tem group_id - precisamos buscar através dos perfis

CREATE OR REPLACE FUNCTION validate_paee_insert()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_student_group_id UUID;
  v_can_insert BOOLEAN;
BEGIN
  -- 1. Buscar group_id do estudante através do perfil de estudante
  SELECT p.group_id INTO v_student_group_id
  FROM user_profiles up
  JOIN profiles p ON p.id = up.profile_id
  WHERE up.user_id = NEW.student_id
    AND p.profile_type = 'student'
  LIMIT 1;
  
  IF v_student_group_id IS NULL THEN
    RAISE EXCEPTION 'Estudante não possui perfil de estudante ou grupo não definido';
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