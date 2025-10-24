-- FASE 1: Adicionar colunas em user_bonds para armazenar dados de matrícula de estudantes
ALTER TABLE public.user_bonds
ADD COLUMN course_period_id uuid REFERENCES public.course_periods(id),
ADD COLUMN turno text,
ADD COLUMN school_year integer;

-- Criar índice para consultas por estudantes
CREATE INDEX idx_user_bonds_student ON public.user_bonds(user_id, type) WHERE type = 'Estudante';

-- FASE 2: Adicionar coluna bond_id em peis para vincular à matrícula específica
ALTER TABLE public.peis
ADD COLUMN bond_id uuid REFERENCES public.user_bonds(id);

-- FASE 5: Atualizar função bond_is_in_use para verificar uso em PEIs
CREATE OR REPLACE FUNCTION public.bond_is_in_use(p_user_id uuid, p_bond_type text, p_bond_identifier text)
RETURNS boolean
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = 'public'
AS $function$
DECLARE
  v_bond_id uuid;
BEGIN
  -- Get the bond_id for this user/type/identifier combination
  SELECT id INTO v_bond_id
  FROM user_bonds
  WHERE user_id = p_user_id
    AND type = p_bond_type
    AND identifier = p_bond_identifier
  LIMIT 1;

  -- Check if bond is being used in PAEEs (student)
  IF p_bond_type = 'Estudante' THEN
    -- Check if this bond is linked to any PEI
    IF EXISTS (
      SELECT 1 FROM peis WHERE bond_id = v_bond_id
    ) THEN
      RETURN TRUE;
    END IF;
    
    -- Check if student has PAEEs (legacy check)
    IF EXISTS (
      SELECT 1 FROM paees WHERE student_id = p_user_id
    ) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  -- Check if bond is being used in PEIs (as teacher)
  IF p_bond_type IN ('Docente', 'TAE') THEN
    IF EXISTS (
      SELECT 1 FROM peis WHERE teacher_id = p_user_id
    ) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  -- Check if bond is being used as coordinator
  IF p_bond_type IN ('Docente', 'TAE') THEN
    IF EXISTS (
      SELECT 1 FROM courses WHERE coordenador_id = p_user_id
    ) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  -- Check if bond is being used in disciplines
  IF p_bond_type IN ('Docente', 'TAE') THEN
    IF EXISTS (
      SELECT 1 FROM user_disciplines WHERE user_id = p_user_id AND active = true
    ) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  RETURN FALSE;
END;
$function$;