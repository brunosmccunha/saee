-- Drop the view that depends on primary_bond_id
DROP VIEW IF EXISTS users_with_active_bond CASCADE;

-- Remove primary_bond_id from users table
ALTER TABLE users DROP COLUMN IF EXISTS primary_bond_id;

-- Drop switch_user_bond function
DROP FUNCTION IF EXISTS switch_user_bond(p_user_id uuid, p_bond_id uuid);

-- Create function to check if a bond is in use
CREATE OR REPLACE FUNCTION bond_is_in_use(p_user_id UUID, p_bond_type TEXT, p_bond_identifier TEXT)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  -- Check if bond is being used in PAEEs (student)
  IF p_bond_type = 'Estudante' THEN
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
$$;