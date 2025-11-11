-- =====================================================
-- Migração Corretiva: Funções RLS e Política rai_modules_select_fast
-- Problema: Funções referenciam tabela student_responsibles que não existe
-- Solução: Usar estrutura correta users.responsible_id -> users.id
-- =====================================================

-- 1. Dropar políticas RLS que dependem das funções
DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PEI" ON public.pei_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem atualizar módulos PEI" ON public.pei_modules;
DROP POLICY IF EXISTS "Usuários autorizados podem inserir módulos PEI" ON public.pei_modules;

DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos PEA" ON public.pea_modules;
DROP POLICY IF EXISTS "Docentes podem atualizar módulos PEA" ON public.pea_modules;
DROP POLICY IF EXISTS "Docentes podem inserir módulos PEA" ON public.pea_modules;

DROP POLICY IF EXISTS "Usuários autorizados podem ver módulos RAI" ON public.rai_modules;
DROP POLICY IF EXISTS "Docentes podem atualizar módulos RAI" ON public.rai_modules;
DROP POLICY IF EXISTS "Docentes podem inserir módulos RAI" ON public.rai_modules;
DROP POLICY IF EXISTS "rai_modules_select_fast" ON public.rai_modules;
DROP POLICY IF EXISTS "rai_modules_insert_teachers_only" ON public.rai_modules;
DROP POLICY IF EXISTS "rai_modules_update_teachers_only" ON public.rai_modules;

-- 2. Dropar funções incorretas
DROP FUNCTION IF EXISTS public.user_can_view_pei_module(text, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_pea_module(text, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_rai_module(text, uuid);
DROP FUNCTION IF EXISTS public.user_can_view_rai_module(uuid);

-- 3. Recriar user_can_view_pei_module com lógica correta
CREATE OR REPLACE FUNCTION public.user_can_view_pei_module(p_user_email TEXT, p_pei_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    is_system_admin(p_user_email)
    OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = p_pei_id
        AND (
          user_has_profile_in_group(p_user_email, pa.group_id, 'CLAI')
          OR is_group_admin(p_user_email, pa.group_id)
        )
    )
    OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN courses c ON c.id = pei.course_id
      JOIN users u ON u.id = c.coordenador_id
      WHERE pei.id = p_pei_id AND u.email = p_user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users student ON student.id = pa.student_id
      JOIN users responsible ON responsible.id = student.responsible_id
      WHERE pei.id = p_pei_id
        AND responsible.email = p_user_email
        AND student.responsible_id IS NOT NULL
    )
    OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users student ON student.id = pa.student_id
      WHERE pei.id = p_pei_id AND student.email = p_user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN pei_disciplines pd ON pd.pei_id = pei.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      JOIN users u ON u.id = ud.user_id
      WHERE pei.id = p_pei_id
        AND u.email = p_user_email
        AND ud.active = true
    )
  );
END;
$$;

-- 4. Recriar user_can_view_pea_module com lógica correta
CREATE OR REPLACE FUNCTION public.user_can_view_pea_module(p_user_email TEXT, p_pea_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    is_system_admin(p_user_email)
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN users u ON u.id = p.teacher_id
      WHERE p.id = p_pea_id AND u.email = p_user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = p_pea_id
        AND (
          user_has_profile_in_group(p_user_email, pa.group_id, 'CLAI')
          OR is_group_admin(p_user_email, pa.group_id)
        )
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      JOIN users u ON u.id = c.coordenador_id
      WHERE p.id = p_pea_id AND u.email = p_user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users student ON student.id = pa.student_id
      JOIN users responsible ON responsible.id = student.responsible_id
      WHERE p.id = p_pea_id
        AND responsible.email = p_user_email
        AND student.responsible_id IS NOT NULL
    )
    OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users student ON student.id = pa.student_id
      WHERE p.id = p_pea_id AND student.email = p_user_email
    )
  );
END;
$$;

-- 5. Recriar user_can_view_rai_module com lógica correta
CREATE OR REPLACE FUNCTION public.user_can_view_rai_module(p_user_email TEXT, p_rai_id UUID)
RETURNS BOOLEAN
LANGUAGE plpgsql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
BEGIN
  RETURN (
    is_system_admin(p_user_email)
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN users u ON u.id = p.teacher_id
      WHERE r.id = p_rai_id AND u.email = p_user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE r.id = p_rai_id
        AND (
          user_has_profile_in_group(p_user_email, pa.group_id, 'CLAI')
          OR is_group_admin(p_user_email, pa.group_id)
        )
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN courses c ON c.id = pei.course_id
      JOIN users u ON u.id = c.coordenador_id
      WHERE r.id = p_rai_id AND u.email = p_user_email
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users student ON student.id = pa.student_id
      JOIN users responsible ON responsible.id = student.responsible_id
      WHERE r.id = p_rai_id
        AND responsible.email = p_user_email
        AND student.responsible_id IS NOT NULL
    )
    OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users student ON student.id = pa.student_id
      WHERE r.id = p_rai_id AND student.email = p_user_email
    )
  );
END;
$$;

-- 6. Recriar políticas RLS para pei_modules
CREATE POLICY "Usuários autorizados podem ver módulos PEI" 
ON public.pei_modules FOR SELECT
USING (user_can_view_pei_module((auth.jwt() ->> 'email'::text), pei_id));

CREATE POLICY "Usuários autorizados podem atualizar módulos PEI" 
ON public.pei_modules FOR UPDATE
USING (user_can_view_pei_module((auth.jwt() ->> 'email'::text), pei_id));

CREATE POLICY "Usuários autorizados podem inserir módulos PEI" 
ON public.pei_modules FOR INSERT
WITH CHECK (user_can_view_pei_module((auth.jwt() ->> 'email'::text), pei_id));

-- 7. Recriar políticas RLS para pea_modules
CREATE POLICY "Usuários autorizados podem ver módulos PEA" 
ON public.pea_modules FOR SELECT
USING (user_can_view_pea_module((auth.jwt() ->> 'email'::text), pea_id));

CREATE POLICY "Docentes podem atualizar módulos PEA" 
ON public.pea_modules FOR UPDATE
USING (user_can_view_pea_module((auth.jwt() ->> 'email'::text), pea_id));

CREATE POLICY "Docentes podem inserir módulos PEA" 
ON public.pea_modules FOR INSERT
WITH CHECK (user_can_view_pea_module((auth.jwt() ->> 'email'::text), pea_id));

-- 8. Recriar políticas RLS para rai_modules
CREATE POLICY "Usuários autorizados podem ver módulos RAI" 
ON public.rai_modules FOR SELECT
USING (user_can_view_rai_module((auth.jwt() ->> 'email'::text), rai_id));

CREATE POLICY "Docentes podem atualizar módulos RAI" 
ON public.rai_modules FOR UPDATE
USING (user_can_view_rai_module((auth.jwt() ->> 'email'::text), rai_id));

CREATE POLICY "Docentes podem inserir módulos RAI" 
ON public.rai_modules FOR INSERT
WITH CHECK (user_can_view_rai_module((auth.jwt() ->> 'email'::text), rai_id));

CREATE POLICY "rai_modules_select_fast" 
ON public.rai_modules FOR SELECT
USING (user_can_view_rai_module((auth.jwt() ->> 'email'::text), rai_id));

CREATE POLICY "rai_modules_insert_teachers_only" 
ON public.rai_modules FOR INSERT
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email'::text)) 
  OR user_is_rai_teacher((auth.jwt() ->> 'email'::text), rai_id)
);

CREATE POLICY "rai_modules_update_teachers_only" 
ON public.rai_modules FOR UPDATE
USING (
  is_system_admin((auth.jwt() ->> 'email'::text)) 
  OR user_is_rai_teacher((auth.jwt() ->> 'email'::text), rai_id)
);