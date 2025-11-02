-- ============================================
-- FUNÇÕES AUXILIARES PARA VERIFICAÇÃO DE PERMISSÕES
-- ============================================

-- Verifica se usuário é coordenador de um curso específico
CREATE OR REPLACE FUNCTION user_is_course_coordinator(_user_id uuid, _course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM courses 
    WHERE id = _course_id 
      AND coordenador_id = _user_id
  )
$$;

-- Verifica se usuário é docente ativo de uma disciplina (através de pei_disciplines)
CREATE OR REPLACE FUNCTION user_is_discipline_teacher(_user_id uuid, _pei_discipline_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM pei_disciplines pd
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pd.id = _pei_discipline_id
      AND ud.user_id = _user_id
      AND ud.active = true
  )
$$;

-- Verifica se usuário é docente ativo da disciplina de um PEA
CREATE OR REPLACE FUNCTION user_is_pea_discipline_teacher(_user_id uuid, _pea_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM peas p
    JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE p.id = _pea_id
      AND ud.user_id = _user_id
      AND ud.active = true
  )
$$;

-- ============================================
-- POLÍTICAS RLS PARA PAEES
-- ============================================

-- Remover políticas antigas
DROP POLICY IF EXISTS "Usuários autenticados podem ver PAEEs" ON paees;
DROP POLICY IF EXISTS "Usuários autenticados podem criar PAEEs" ON paees;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar PAEEs" ON paees;
DROP POLICY IF EXISTS "Usuários autenticados podem deletar PAEEs" ON paees;

-- SELECT: CLAI, Admins do grupo ou Admins globais
CREATE POLICY "CLAI e Admins podem ver PAEEs do grupo"
ON paees FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
  OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);

-- INSERT: CLAI, Admins do grupo ou Admins globais
CREATE POLICY "CLAI e Admins podem criar PAEEs no grupo"
ON paees FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
  OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);

-- UPDATE: CLAI, Admins do grupo ou Admins globais
CREATE POLICY "CLAI e Admins podem atualizar PAEEs do grupo"
ON paees FOR UPDATE
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
  OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);

-- DELETE: CLAI, Admins do grupo ou Admins globais
CREATE POLICY "CLAI e Admins podem deletar PAEEs do grupo"
ON paees FOR DELETE
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), group_id, 'CLAI')
  OR is_group_admin((auth.jwt() ->> 'email'::text), group_id)
);

-- ============================================
-- POLÍTICAS RLS PARA PAEE_MODULES
-- ============================================

DROP POLICY IF EXISTS "Usuários autenticados podem ver módulos dos PAEEs do seu grup" ON paee_modules;
DROP POLICY IF EXISTS "Usuários autenticados podem inserir módulos PAEE" ON paee_modules;
DROP POLICY IF EXISTS "Usuários autenticados podem atualizar módulos PAEE" ON paee_modules;

-- SELECT: Seguir regras do PAEE
CREATE POLICY "CLAI e Admins podem ver módulos PAEE do grupo"
ON paee_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_modules.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), p.group_id)
      )
  )
);

-- INSERT: Seguir regras do PAEE
CREATE POLICY "CLAI e Admins podem inserir módulos PAEE no grupo"
ON paee_modules FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_modules.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), p.group_id)
      )
  )
);

-- UPDATE: Seguir regras do PAEE
CREATE POLICY "CLAI e Admins podem atualizar módulos PAEE do grupo"
ON paee_modules FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM paees p
    WHERE p.id = paee_modules.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), p.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), p.group_id)
      )
  )
);

-- ============================================
-- POLÍTICAS RLS PARA PEIS
-- ============================================

DROP POLICY IF EXISTS "Usuários podem ver PEIs do seu grupo" ON peis;
DROP POLICY IF EXISTS "Coordenadores e CLAI podem criar PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenadores e CLAI podem atualizar PEIs" ON peis;
DROP POLICY IF EXISTS "Coordenadores e CLAI podem deletar PEIs" ON peis;

-- SELECT: CLAI, Coordenadores do curso, Admins do grupo ou Admins globais
CREATE POLICY "CLAI, Coordenadores e Admins podem ver PEIs do grupo"
ON peis FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          peis.course_id
        )
      )
  )
);

-- INSERT: CLAI, Coordenadores do curso, Admins do grupo ou Admins globais
CREATE POLICY "CLAI, Coordenadores e Admins podem criar PEIs no grupo"
ON peis FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          peis.course_id
        )
      )
  )
);

-- UPDATE: CLAI, Coordenadores do curso, Admins do grupo ou Admins globais
CREATE POLICY "CLAI, Coordenadores e Admins podem atualizar PEIs do grupo"
ON peis FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          peis.course_id
        )
      )
  )
);

-- DELETE: CLAI, Coordenadores do curso, Admins do grupo ou Admins globais
CREATE POLICY "CLAI, Coordenadores e Admins podem deletar PEIs do grupo"
ON peis FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM paees pa
    WHERE pa.id = peis.paee_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          peis.course_id
        )
      )
  )
);

-- ============================================
-- POLÍTICAS RLS PARA PEI_MODULES
-- ============================================

DROP POLICY IF EXISTS "Usuários podem ver módulos dos PEIs do seu grupo" ON pei_modules;
DROP POLICY IF EXISTS "Coordenadores e CLAI podem inserir módulos PEI" ON pei_modules;
DROP POLICY IF EXISTS "Coordenadores e CLAI podem atualizar módulos PEI" ON pei_modules;

-- SELECT: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem ver módulos PEI do grupo"
ON pei_modules FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- INSERT: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem inserir módulos PEI no grupo"
ON pei_modules FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- UPDATE: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem atualizar módulos PEI do grupo"
ON pei_modules FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_modules.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- ============================================
-- POLÍTICAS RLS PARA PEI_DISCIPLINES
-- ============================================

DROP POLICY IF EXISTS "Coordenadores e CLAI podem gerenciar disciplinas do PEI" ON pei_disciplines;
DROP POLICY IF EXISTS "Usuários do grupo podem ver disciplinas do PEI" ON pei_disciplines;

-- SELECT: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem ver disciplinas PEI do grupo"
ON pei_disciplines FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_disciplines.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- INSERT: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem inserir disciplinas PEI no grupo"
ON pei_disciplines FOR INSERT
WITH CHECK (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_disciplines.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- UPDATE: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem atualizar disciplinas PEI do grupo"
ON pei_disciplines FOR UPDATE
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_disciplines.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- DELETE: Seguir regras do PEI
CREATE POLICY "CLAI, Coordenadores e Admins podem deletar disciplinas PEI do grupo"
ON pei_disciplines FOR DELETE
USING (
  EXISTS (
    SELECT 1 FROM peis pei
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pei.id = pei_disciplines.pei_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_has_profile_in_group((auth.jwt() ->> 'email'::text), pa.group_id, 'CLAI')
        OR is_group_admin((auth.jwt() ->> 'email'::text), pa.group_id)
        OR user_is_course_coordinator(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          pei.course_id
        )
      )
  )
);

-- ============================================
-- POLÍTICAS RLS PARA PEAS
-- ============================================

DROP POLICY IF EXISTS "Docentes e membros do grupo podem ver PEAs" ON peas;
DROP POLICY IF EXISTS "Sistema e docentes podem criar PEAs" ON peas;
DROP POLICY IF EXISTS "Docentes podem atualizar seus próprios PEAs" ON peas;

-- SELECT: Docentes da disciplina ou Admins globais (sem ver outros grupos)
CREATE POLICY "Docentes podem ver PEAs das suas disciplinas"
ON peas FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_is_discipline_teacher(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    pei_discipline_id
  )
);

-- INSERT: Docentes da disciplina ou Admins globais
CREATE POLICY "Docentes podem criar PEAs nas suas disciplinas"
ON peas FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_is_discipline_teacher(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    pei_discipline_id
  )
);

-- UPDATE: Docentes da disciplina ou Admins globais
CREATE POLICY "Docentes podem atualizar PEAs das suas disciplinas"
ON peas FOR UPDATE
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_is_discipline_teacher(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    pei_discipline_id
  )
);

-- ============================================
-- POLÍTICAS RLS PARA PEA_MODULES
-- ============================================

DROP POLICY IF EXISTS "Docentes podem gerenciar módulos dos seus PEAs" ON pea_modules;

-- ALL: Docentes da disciplina ou Admins globais
CREATE POLICY "Docentes podem gerenciar módulos PEA das suas disciplinas"
ON pea_modules FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM peas p
    WHERE p.id = pea_modules.pea_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_is_discipline_teacher(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          p.pei_discipline_id
        )
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM peas p
    WHERE p.id = pea_modules.pea_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_is_discipline_teacher(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          p.pei_discipline_id
        )
      )
  )
);

-- ============================================
-- POLÍTICAS RLS PARA RAIS
-- ============================================

DROP POLICY IF EXISTS "Docentes e membros do grupo podem ver RAIs" ON rais;
DROP POLICY IF EXISTS "Docentes podem criar RAIs para seus PEAs" ON rais;
DROP POLICY IF EXISTS "Docentes podem atualizar seus RAIs" ON rais;

-- SELECT: Docentes da disciplina do PEA ou Admins globais
CREATE POLICY "Docentes podem ver RAIs das suas disciplinas"
ON rais FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_is_pea_discipline_teacher(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    pea_id
  )
);

-- INSERT: Docentes da disciplina do PEA ou Admins globais
CREATE POLICY "Docentes podem criar RAIs nas suas disciplinas"
ON rais FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_is_pea_discipline_teacher(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    pea_id
  )
);

-- UPDATE: Docentes da disciplina do PEA ou Admins globais
CREATE POLICY "Docentes podem atualizar RAIs das suas disciplinas"
ON rais FOR UPDATE
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR user_is_pea_discipline_teacher(
    (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
    pea_id
  )
);

-- ============================================
-- POLÍTICAS RLS PARA RAI_MODULES
-- ============================================

DROP POLICY IF EXISTS "Docentes podem gerenciar módulos dos seus RAIs" ON rai_modules;

-- ALL: Docentes da disciplina do PEA ou Admins globais
CREATE POLICY "Docentes podem gerenciar módulos RAI das suas disciplinas"
ON rai_modules FOR ALL
USING (
  EXISTS (
    SELECT 1 FROM rais r
    WHERE r.id = rai_modules.rai_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_is_pea_discipline_teacher(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          r.pea_id
        )
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM rais r
    WHERE r.id = rai_modules.rai_id
      AND (
        is_system_admin((auth.jwt() ->> 'email'::text))
        OR user_is_pea_discipline_teacher(
          (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email'::text)),
          r.pea_id
        )
      )
  )
);