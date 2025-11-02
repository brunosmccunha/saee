-- Desabilitar constraint temporariamente para permitir dados existentes
-- Vamos usar uma abordagem diferente: tornar a validação apenas para novos registros

-- Criar trigger que valida apenas em INSERT e UPDATE
CREATE OR REPLACE FUNCTION validate_student_bond()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.type = 'Estudante' AND NEW.active = true THEN
    IF NEW.course_id IS NULL OR NEW.turno IS NULL THEN
      RAISE EXCEPTION 'Vínculos de estudante devem ter curso e turno definidos';
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Aplicar trigger apenas para INSERT e UPDATE de vínculos ativos
DROP TRIGGER IF EXISTS validate_student_bond_trigger ON user_bonds;
CREATE TRIGGER validate_student_bond_trigger
  BEFORE INSERT OR UPDATE ON user_bonds
  FOR EACH ROW
  EXECUTE FUNCTION validate_student_bond();

-- Função para verificar uso detalhado de vínculo
CREATE OR REPLACE FUNCTION get_bond_usage_info(p_bond_id uuid)
RETURNS jsonb
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_result jsonb;
BEGIN
  SELECT jsonb_build_object(
    'is_in_use', EXISTS(SELECT 1 FROM peis WHERE bond_id = p_bond_id),
    'pei_count', (SELECT COUNT(*) FROM peis WHERE bond_id = p_bond_id),
    'can_edit_course', NOT EXISTS(SELECT 1 FROM peis WHERE bond_id = p_bond_id)
  ) INTO v_result;
  
  RETURN v_result;
END;
$$;