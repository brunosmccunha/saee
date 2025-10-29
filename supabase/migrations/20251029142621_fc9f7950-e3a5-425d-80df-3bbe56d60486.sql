-- Função helper para verificar se usuário tem um perfil específico no grupo
CREATE OR REPLACE FUNCTION public.user_has_profile_in_group(
  _user_email text,
  _group_id uuid,
  _profile_name text
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1
    FROM users u
    JOIN user_profiles up ON up.user_id = u.id
    JOIN profiles p ON p.id = up.profile_id
    WHERE u.email = _user_email
      AND p.group_id = _group_id
      AND p.name = _profile_name
  )
$$;

-- Atualizar RLS da tabela peis para incluir CLAI
DROP POLICY IF EXISTS "Coordenadores podem atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenadores podem criar PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenadores podem deletar PEIs" ON peis;

CREATE POLICY "Coordenadores e CLAI podem atualizar PEIs" ON peis
FOR UPDATE
USING (
  coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
  OR is_system_admin((auth.jwt() ->> 'email'))
  OR (
    EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = peis.paee_id
      AND user_has_profile_in_group((auth.jwt() ->> 'email'), pa.group_id, 'CLAI')
    )
  )
);

CREATE POLICY "Coordenadores e CLAI podem criar PEIs" ON peis
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = peis.paee_id
    AND (
      p.group_id = get_user_group_id((auth.jwt() ->> 'email'))
      OR is_system_admin((auth.jwt() ->> 'email'))
      OR user_has_profile_in_group((auth.jwt() ->> 'email'), p.group_id, 'CLAI')
    )
  )
);

CREATE POLICY "Coordenadores e CLAI podem deletar PEIs" ON peis
FOR DELETE
USING (
  coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
  OR is_system_admin((auth.jwt() ->> 'email'))
  OR (
    EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = peis.paee_id
      AND user_has_profile_in_group((auth.jwt() ->> 'email'), pa.group_id, 'CLAI')
    )
  )
);

-- Atualizar RLS da tabela pei_modules para incluir CLAI
DROP POLICY IF EXISTS "Coordenadores podem atualizar módulos PEI" ON pei_modules;
DROP POLICY IF EXISTS "Coordenadores podem inserir módulos PEI" ON pei_modules;

CREATE POLICY "Coordenadores e CLAI podem atualizar módulos PEI" ON pei_modules
FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees p ON p.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
    AND (
      p.group_id = get_user_group_id((auth.jwt() ->> 'email'))
      OR is_system_admin((auth.jwt() ->> 'email'))
      OR user_has_profile_in_group((auth.jwt() ->> 'email'), p.group_id, 'CLAI')
    )
  )
);

CREATE POLICY "Coordenadores e CLAI podem inserir módulos PEI" ON pei_modules
FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees p ON p.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
    AND (
      p.group_id = get_user_group_id((auth.jwt() ->> 'email'))
      OR is_system_admin((auth.jwt() ->> 'email'))
      OR user_has_profile_in_group((auth.jwt() ->> 'email'), p.group_id, 'CLAI')
    )
  )
);

-- Atualizar RLS da tabela pei_disciplines para incluir CLAI
DROP POLICY IF EXISTS "Coordenadores podem gerenciar disciplinas do PEI" ON pei_disciplines;

CREATE POLICY "Coordenadores e CLAI podem gerenciar disciplinas do PEI" ON pei_disciplines
FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = pei_disciplines.pei_id
    AND (
      p.coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
      OR is_system_admin((auth.jwt() ->> 'email'))
      OR user_has_profile_in_group((auth.jwt() ->> 'email'), pa.group_id, 'CLAI')
    )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM peis p
    JOIN paees pa ON pa.id = p.paee_id
    WHERE p.id = pei_disciplines.pei_id
    AND (
      p.coordinator_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'))
      OR is_system_admin((auth.jwt() ->> 'email'))
      OR user_has_profile_in_group((auth.jwt() ->> 'email'), pa.group_id, 'CLAI')
    )
  )
);