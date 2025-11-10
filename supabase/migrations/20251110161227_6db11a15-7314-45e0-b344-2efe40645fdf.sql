-- Criar função auxiliar para resolver email JWT → UUID
CREATE OR REPLACE FUNCTION public.get_user_id_from_jwt()
RETURNS uuid
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path TO 'public'
AS $$
  SELECT id 
  FROM users 
  WHERE email = (auth.jwt() ->> 'email')::text
  LIMIT 1
$$;

-- Dropar política antiga se existir
DROP POLICY IF EXISTS "Docentes podem ver módulos PEI de suas disciplinas" ON pei_modules;

-- Criar nova política RLS otimizada usando UUID
CREATE POLICY "Docentes podem ver módulos PEI de suas disciplinas" 
ON pei_modules FOR SELECT
USING (
  -- Docentes com user_disciplines ativas
  EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.pei_id = pei_modules.pei_id
      AND ud.user_id = get_user_id_from_jwt()
      AND ud.active = true
  )
  OR 
  -- Coordenadores do PEI
  EXISTS (
    SELECT 1
    FROM peis p
    WHERE p.id = pei_modules.pei_id
      AND p.coordinator_id = get_user_id_from_jwt()
  )
  OR 
  -- Admins do sistema
  is_system_admin((auth.jwt() ->> 'email')::text)
);