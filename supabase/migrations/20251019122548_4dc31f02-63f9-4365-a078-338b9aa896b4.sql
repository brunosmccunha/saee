-- Adicionar coluna coordenador_id na tabela courses
ALTER TABLE courses 
ADD COLUMN coordenador_id uuid REFERENCES users(id) ON DELETE SET NULL;

-- Criar índice para performance
CREATE INDEX idx_courses_coordenador ON courses(coordenador_id);

-- Função para validar se o coordenador é docente e está no perfil correto
CREATE OR REPLACE FUNCTION validate_course_coordinator()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  IF NEW.coordenador_id IS NOT NULL THEN
    -- Verificar se o usuário existe e é docente
    IF NOT EXISTS (
      SELECT 1 FROM users 
      WHERE id = NEW.coordenador_id 
      AND type = 'Docente'
    ) THEN
      RAISE EXCEPTION 'O coordenador deve ser um usuário do tipo Docente';
    END IF;
    
    -- Verificar se o coordenador tem o perfil correto no grupo (se o curso tiver grupo)
    IF NEW.group_id IS NOT NULL THEN
      IF NOT EXISTS (
        SELECT 1 
        FROM user_profiles up
        JOIN profiles p ON p.id = up.profile_id
        WHERE up.user_id = NEW.coordenador_id
        AND p.group_id = NEW.group_id
        AND p.name = 'Coordenadores de Cursos'
      ) THEN
        RAISE EXCEPTION 'O coordenador deve estar no perfil "Coordenadores de Cursos" do grupo do curso';
      END IF;
    END IF;
  END IF;
  
  RETURN NEW;
END;
$$;

-- Aplicar trigger para validação
CREATE TRIGGER check_course_coordinator
BEFORE INSERT OR UPDATE ON courses
FOR EACH ROW
EXECUTE FUNCTION validate_course_coordinator();