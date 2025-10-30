-- Remover trigger obsoleto que referencia course_years
DROP TRIGGER IF EXISTS prevent_course_deletion_with_years_trigger ON courses;

-- Remover funções obsoletas
DROP FUNCTION IF EXISTS prevent_course_deletion_with_years();
DROP FUNCTION IF EXISTS course_has_years(uuid);

-- Criar nova função que usa course_has_dependencies (que já está correta)
CREATE OR REPLACE FUNCTION prevent_course_deletion_with_periods()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF public.course_has_dependencies(OLD.id) THEN
    RAISE EXCEPTION 'Não é possível excluir um curso que possui períodos ou disciplinas cadastrados. Desative-o ao invés de excluir.';
  END IF;
  RETURN OLD;
END;
$$;

-- Criar novo trigger usando a função atualizada
CREATE TRIGGER prevent_course_deletion_with_periods_trigger
  BEFORE DELETE ON courses
  FOR EACH ROW
  EXECUTE FUNCTION prevent_course_deletion_with_periods();