-- Política para permitir que docentes vejam módulos PEI das disciplinas que lecionam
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
    WHERE pei.id = pei_modules.pei_id
      AND u.email = (auth.jwt() ->> 'email')
      AND ud.active = true
  )
);