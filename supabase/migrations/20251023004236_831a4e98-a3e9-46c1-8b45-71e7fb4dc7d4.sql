-- Adicionar política RLS para DELETE na tabela peis
CREATE POLICY "Coordenadores podem deletar PEIs"
ON peis
FOR DELETE
TO public
USING (
  coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
  OR is_system_admin((auth.jwt() ->> 'email'))
);

-- Modificar foreign key de pei_modules para ON DELETE CASCADE
ALTER TABLE pei_modules
DROP CONSTRAINT IF EXISTS pei_modules_pei_id_fkey,
ADD CONSTRAINT pei_modules_pei_id_fkey
  FOREIGN KEY (pei_id)
  REFERENCES peis(id)
  ON DELETE CASCADE;

-- Modificar foreign key de pei_disciplines para ON DELETE CASCADE
ALTER TABLE pei_disciplines
DROP CONSTRAINT IF EXISTS pei_disciplines_pei_id_fkey,
ADD CONSTRAINT pei_disciplines_pei_id_fkey
  FOREIGN KEY (pei_id)
  REFERENCES peis(id)
  ON DELETE CASCADE;