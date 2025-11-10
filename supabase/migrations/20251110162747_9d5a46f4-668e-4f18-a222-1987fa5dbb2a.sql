-- Corrigir política RLS de pei_modules usando sintaxe correta do Supabase
DROP POLICY IF EXISTS "Docentes podem ver módulos PEI de suas disciplinas" ON pei_modules;

CREATE POLICY "Docentes podem ver módulos PEI de suas disciplinas" 
ON pei_modules FOR SELECT
USING (
  -- Docentes com user_disciplines ativas
  EXISTS (
    SELECT 1
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE pd.pei_id = pei_modules.pei_id
      AND u.email = (auth.jwt() ->> 'email')::text
      AND ud.active = true
  )
  OR 
  -- Coordenadores do PEI
  EXISTS (
    SELECT 1
    FROM peis p
    JOIN users u ON u.id = p.coordinator_id
    WHERE p.id = pei_modules.pei_id
      AND u.email = (auth.jwt() ->> 'email')::text
  )
  OR 
  -- Admins do sistema
  is_system_admin((auth.jwt() ->> 'email')::text)
);