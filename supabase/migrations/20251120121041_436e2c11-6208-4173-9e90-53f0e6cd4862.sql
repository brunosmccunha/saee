-- CORREÇÃO 1: Corrigir ambiguidade na função get_pei_modules_secure
DROP FUNCTION IF EXISTS public.get_pei_modules_secure(uuid);

CREATE OR REPLACE FUNCTION public.get_pei_modules_secure(p_pei_id uuid)
RETURNS TABLE (
  id uuid,
  pei_id uuid,
  module_number integer,
  module_data jsonb,
  completed boolean,
  created_at timestamptz,
  updated_at timestamptz,
  last_updated_by uuid
)
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_paee_id uuid;
  v_has_permission boolean := false;
BEGIN
  -- Buscar o paee_id do PEI (CORRIGIDO: especificar peis.id e peis.paee_id)
  SELECT peis.paee_id INTO v_paee_id
  FROM peis
  WHERE peis.id = p_pei_id;

  IF v_paee_id IS NULL THEN
    RAISE EXCEPTION 'PEI não encontrado';
  END IF;

  -- Verificar permissões usando função existente
  SELECT user_can_view_paee(auth.uid(), v_paee_id) INTO v_has_permission;

  IF NOT v_has_permission THEN
    RAISE EXCEPTION 'Sem permissão para visualizar este PEI';
  END IF;

  -- Retornar os módulos do PEI
  RETURN QUERY
  SELECT 
    pm.id,
    pm.pei_id,
    pm.module_number,
    pm.module_data,
    pm.completed,
    pm.created_at,
    pm.updated_at,
    pm.last_updated_by
  FROM pei_modules pm
  WHERE pm.pei_id = p_pei_id
  ORDER BY pm.module_number;
END;
$$;

-- CORREÇÃO 2: Permitir teacher_id NULL na tabela peas
ALTER TABLE peas ALTER COLUMN teacher_id DROP NOT NULL;

-- CORREÇÃO 3: Ajustar trigger para SEMPRE criar PEAs
DROP TRIGGER IF EXISTS trigger_create_pea_on_discipline_add ON pei_disciplines;
DROP FUNCTION IF EXISTS public.create_pea_on_discipline_add();

CREATE OR REPLACE FUNCTION public.create_pea_on_discipline_add()
RETURNS TRIGGER
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  v_teacher_id uuid;
  v_pea_exists boolean;
  v_status text;
BEGIN
  -- Verificar se já existe um PEA para esta disciplina do PEI
  SELECT EXISTS(
    SELECT 1 FROM peas WHERE pei_discipline_id = NEW.id
  ) INTO v_pea_exists;

  -- Se já existe, não criar outro
  IF v_pea_exists THEN
    RETURN NEW;
  END IF;

  -- Buscar o primeiro docente ativo da disciplina
  SELECT ud.user_id INTO v_teacher_id
  FROM user_disciplines ud
  WHERE ud.discipline_id = NEW.discipline_id
    AND ud.active = true
  ORDER BY ud.created_at ASC
  LIMIT 1;

  -- Definir status baseado na existência de professor
  IF v_teacher_id IS NULL THEN
    v_status := 'Aguardando Docente';
  ELSE
    v_status := 'Em elaboração';
  END IF;

  -- SEMPRE criar o PEA (com ou sem professor)
  INSERT INTO peas (pei_discipline_id, teacher_id, status)
  VALUES (
    NEW.id, 
    v_teacher_id,  -- Pode ser NULL
    v_status
  )
  ON CONFLICT DO NOTHING;

  RETURN NEW;
END;
$$;

CREATE TRIGGER trigger_create_pea_on_discipline_add
  AFTER INSERT ON pei_disciplines
  FOR EACH ROW
  EXECUTE FUNCTION public.create_pea_on_discipline_add();

-- CORREÇÃO 4: Criar PEAs retroativos para disciplinas sem PEA
INSERT INTO peas (pei_discipline_id, teacher_id, status)
SELECT 
  pd.id,
  (SELECT ud.user_id 
   FROM user_disciplines ud 
   WHERE ud.discipline_id = pd.discipline_id 
     AND ud.active = true 
   LIMIT 1),
  CASE 
    WHEN EXISTS(
      SELECT 1 FROM user_disciplines ud 
      WHERE ud.discipline_id = pd.discipline_id 
        AND ud.active = true
    ) THEN 'Em elaboração'
    ELSE 'Aguardando Docente'
  END
FROM pei_disciplines pd
WHERE NOT EXISTS(
  SELECT 1 FROM peas WHERE pei_discipline_id = pd.id
)
ON CONFLICT DO NOTHING;