-- Permitir que autorizadores (responsável/estudante) salvem rascunho de resposta no módulo 6
CREATE POLICY "Autorizadores podem salvar resposta no módulo 6"
ON paee_modules
FOR INSERT
TO authenticated
WITH CHECK (
  module_number = 6 
  AND EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_modules.paee_id
    AND (
      -- Se for o próprio estudante (maior de idade)
      EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = p.student_id
        AND u.email = (auth.jwt() ->> 'email')
        AND EXTRACT(YEAR FROM AGE(u.birth_date)) >= 18
      )
      OR
      -- Se for o responsável (estudante menor de idade)
      EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = p.student_id
        AND EXISTS (
          SELECT 1 FROM users r
          WHERE r.id = u.responsible_id
          AND r.email = (auth.jwt() ->> 'email')
        )
      )
    )
  )
);

CREATE POLICY "Autorizadores podem atualizar resposta no módulo 6"
ON paee_modules
FOR UPDATE
TO authenticated
USING (
  module_number = 6 
  AND EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_modules.paee_id
    AND (
      EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = p.student_id
        AND u.email = (auth.jwt() ->> 'email')
        AND EXTRACT(YEAR FROM AGE(u.birth_date)) >= 18
      )
      OR
      EXISTS (
        SELECT 1 FROM users u
        WHERE u.id = p.student_id
        AND EXISTS (
          SELECT 1 FROM users r
          WHERE r.id = u.responsible_id
          AND r.email = (auth.jwt() ->> 'email')
        )
      )
    )
  )
);