-- Remover trigger duplicado se existir
DROP TRIGGER IF EXISTS mark_bond_used_on_pei ON peis;

-- Adicionar coluna para rastrear vínculos históricos
ALTER TABLE user_bonds ADD COLUMN IF NOT EXISTS used_in_history boolean DEFAULT false;

-- Marcar vínculos existentes que já foram usados em PEIs
UPDATE user_bonds ub
SET used_in_history = true
WHERE EXISTS (
  SELECT 1 FROM peis WHERE bond_id = ub.id
);

-- Criar função para marcar vínculos como usados quando PEI é criado/atualizado
CREATE OR REPLACE FUNCTION mark_bond_as_used()
RETURNS TRIGGER 
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path TO 'public'
AS $$
BEGIN
  IF NEW.bond_id IS NOT NULL THEN
    UPDATE user_bonds 
    SET used_in_history = true 
    WHERE id = NEW.bond_id;
  END IF;
  RETURN NEW;
END;
$$;

-- Criar trigger para marcar bond quando PEI usa ele
CREATE TRIGGER mark_bond_used_on_pei
  AFTER INSERT OR UPDATE ON peis
  FOR EACH ROW
  WHEN (NEW.bond_id IS NOT NULL)
  EXECUTE FUNCTION mark_bond_as_used();

-- Atualizar função bond_is_in_use para considerar histórico
CREATE OR REPLACE FUNCTION public.bond_is_in_use(p_user_id uuid, p_bond_type text, p_bond_identifier text)
RETURNS boolean
LANGUAGE plpgsql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
DECLARE
  v_bond_id uuid;
  v_used_in_history boolean;
BEGIN
  -- Buscar bond_id e verificar histórico
  SELECT id, used_in_history INTO v_bond_id, v_used_in_history
  FROM user_bonds
  WHERE user_id = p_user_id
    AND type = p_bond_type
    AND identifier = p_bond_identifier
  LIMIT 1;

  -- Se foi usado no histórico, está em uso (mesmo que PEI tenha sido deletado)
  IF v_used_in_history = true THEN
    RETURN TRUE;
  END IF;

  -- Verificações atuais (PAEEs, disciplines, coordinator)
  IF p_bond_type = 'Estudante' THEN
    IF EXISTS (SELECT 1 FROM peis WHERE bond_id = v_bond_id) THEN
      RETURN TRUE;
    END IF;
    IF EXISTS (SELECT 1 FROM paees WHERE student_id = p_user_id) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  IF p_bond_type IN ('Docente', 'TAE') THEN
    IF EXISTS (SELECT 1 FROM peis WHERE teacher_id = p_user_id) THEN
      RETURN TRUE;
    END IF;
    IF EXISTS (SELECT 1 FROM courses WHERE coordenador_id = p_user_id) THEN
      RETURN TRUE;
    END IF;
    IF EXISTS (SELECT 1 FROM user_disciplines WHERE user_id = p_user_id AND active = true) THEN
      RETURN TRUE;
    END IF;
  END IF;
  
  RETURN FALSE;
END;
$$;

-- Atualizar função course_has_dependencies para incluir vínculos históricos
CREATE OR REPLACE FUNCTION public.course_has_dependencies(course_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.course_periods WHERE course_id = course_uuid
  ) OR EXISTS (
    SELECT 1 FROM public.course_disciplines cd
    JOIN public.course_periods cp ON cp.id = cd.course_period_id
    WHERE cp.course_id = course_uuid
  ) OR EXISTS (
    SELECT 1 FROM public.user_bonds 
    WHERE course_id = course_uuid 
      AND (active = true OR used_in_history = true)
  )
$$;