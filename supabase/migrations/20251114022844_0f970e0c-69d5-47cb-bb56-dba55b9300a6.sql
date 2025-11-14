-- ========================================
-- CORREÇÃO: Adicionar regras de Group Admin nas funções de visibilidade
-- Permite que usuários com perfis 'Administradores', 'CLAI' e 'Coordenadores de Cursos'
-- de um grupo vejam todos os PAEEs/PEIs/módulos daquele grupo
-- ========================================

-- FASE 1: Atualizar user_can_view_paee()
CREATE OR REPLACE FUNCTION public.user_can_view_paee(
  p_user_id uuid,
  p_paee_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global
    is_admin_by_any_method(p_user_id)
    OR
    -- Admin do grupo local
    EXISTS (
      SELECT 1 FROM paees pa
      JOIN profiles prof ON prof.group_id = pa.group_id
      JOIN user_profiles up ON up.profile_id = prof.id
      WHERE pa.id = p_paee_id
        AND up.user_id = p_user_id
        AND prof.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
    )
    OR
    -- É o próprio estudante
    EXISTS (
      SELECT 1 FROM paees 
      WHERE id = p_paee_id AND student_id = p_user_id
    )
    OR
    -- É responsável legal
    EXISTS (
      SELECT 1 FROM paees pa
      JOIN users u ON u.id = pa.student_id
      WHERE pa.id = p_paee_id AND u.responsible_id = p_user_id
    )
    OR
    -- É coordenador de PEI
    EXISTS (
      SELECT 1 FROM peis pei
      WHERE pei.paee_id = p_paee_id 
        AND pei.coordinator_id = p_user_id
    )
    OR
    -- É coordenador de curso
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN courses c ON c.id = pei.course_id
      WHERE pei.paee_id = p_paee_id 
        AND c.coordenador_id = p_user_id
    )
    OR
    -- É docente de disciplina
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN pei_disciplines pd ON pd.pei_id = pei.id
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pei.paee_id = p_paee_id 
        AND ud.user_id = p_user_id
        AND ud.active = true
    );
$$;

-- FASE 2: Atualizar user_can_view_pei()
CREATE OR REPLACE FUNCTION public.user_can_view_pei(
  p_user_id uuid,
  p_pei_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global
    is_admin_by_any_method(p_user_id)
    OR
    -- Admin do grupo local
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN profiles prof ON prof.group_id = pa.group_id
      JOIN user_profiles up ON up.profile_id = prof.id
      WHERE pei.id = p_pei_id
        AND up.user_id = p_user_id
        AND prof.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
    )
    OR
    -- É coordenador do PEI
    EXISTS (
      SELECT 1 FROM peis 
      WHERE id = p_pei_id AND coordinator_id = p_user_id
    )
    OR
    -- É coordenador do curso
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN courses c ON c.id = pei.course_id
      WHERE pei.id = p_pei_id AND c.coordenador_id = p_user_id
    )
    OR
    -- É o estudante
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = p_pei_id AND pa.student_id = p_user_id
    )
    OR
    -- É responsável legal
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN users u ON u.id = pa.student_id
      WHERE pei.id = p_pei_id AND u.responsible_id = p_user_id
    )
    OR
    -- É docente
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
      WHERE pd.pei_id = p_pei_id 
        AND ud.user_id = p_user_id
        AND ud.active = true
    );
$$;

-- FASE 3: Atualizar user_can_view_paee_module()
CREATE OR REPLACE FUNCTION public.user_can_view_paee_module(
  p_user_id uuid,
  p_paee_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global
    is_admin_by_any_method(p_user_id)
    OR
    -- Admin do grupo local (SEM exigir authorization_status)
    EXISTS (
      SELECT 1 FROM paees pa
      JOIN profiles prof ON prof.group_id = pa.group_id
      JOIN user_profiles up ON up.profile_id = prof.id
      WHERE pa.id = p_paee_id
        AND up.user_id = p_user_id
        AND prof.name IN ('Administradores', 'CLAI')
    )
    OR
    -- É o estudante OU responsável (sempre pode ver para autorizar)
    EXISTS (
      SELECT 1 FROM paees pa
      LEFT JOIN users u ON u.id = pa.student_id
      WHERE pa.id = p_paee_id
        AND (pa.student_id = p_user_id OR u.responsible_id = p_user_id)
    )
    OR
    -- É coordenador/docente e está autorizado
    (
      EXISTS (
        SELECT 1 FROM peis pei
        WHERE pei.paee_id = p_paee_id 
          AND pei.coordinator_id = p_user_id
      )
      AND EXISTS (
        SELECT 1 FROM paees WHERE id = p_paee_id AND authorization_status = 'authorized'
      )
    );
$$;

-- FASE 4: Atualizar user_can_view_pei_module()
CREATE OR REPLACE FUNCTION public.user_can_view_pei_module(
  p_user_id uuid,
  p_pei_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT 
    -- Admin global
    is_admin_by_any_method(p_user_id)
    OR
    -- Admin do grupo local (SEM exigir authorization_status)
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      JOIN profiles prof ON prof.group_id = pa.group_id
      JOIN user_profiles up ON up.profile_id = prof.id
      WHERE pei.id = p_pei_id
        AND up.user_id = p_user_id
        AND prof.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
    )
    OR
    -- É coordenador do PEI
    EXISTS (
      SELECT 1 FROM peis 
      WHERE id = p_pei_id AND coordinator_id = p_user_id
    )
    OR
    -- É o estudante OU responsável (sempre pode ver)
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      LEFT JOIN users u ON u.id = pa.student_id
      WHERE pei.id = p_pei_id
        AND (pa.student_id = p_user_id OR u.responsible_id = p_user_id)
    )
    OR
    -- É docente e está autorizado
    (
      EXISTS (
        SELECT 1 FROM pei_disciplines pd
        JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
        WHERE pd.pei_id = p_pei_id 
          AND ud.user_id = p_user_id
          AND ud.active = true
      )
      AND EXISTS (
        SELECT 1 FROM peis pei
        JOIN paees pa ON pa.id = pei.paee_id
        WHERE pei.id = p_pei_id AND pa.authorization_status = 'authorized'
      )
    );
$$;