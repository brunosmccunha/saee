-- Verificar e corrigir a política de pei_modules para incluir a cláusula pei_id corretamente
DROP POLICY IF EXISTS "Docentes podem ver módulos PEI de suas disciplinas" ON pei_modules;

CREATE POLICY "Docentes podem ver módulos PEI de suas disciplinas"
ON pei_modules
FOR SELECT
USING (
  EXISTS (
    SELECT 1
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    JOIN users u ON u.id = ud.user_id
    WHERE pei_modules.pei_id = pei.id
      AND u.email = (auth.jwt() ->> 'email')
      AND ud.active = true
  )
);