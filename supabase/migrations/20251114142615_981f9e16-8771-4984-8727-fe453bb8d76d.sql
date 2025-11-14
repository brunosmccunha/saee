-- ========================================
-- CORREÇÃO DE POLÍTICAS RLS PARA GRUPOS LOCAIS (FINAL)
-- Permite que admins de grupos vejam dados do próprio grupo
-- ========================================

-- ====================================
-- TABELA: users - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "group_admins_view_group_users" ON users;
DROP POLICY IF EXISTS "users_basic_select" ON users;
DROP POLICY IF EXISTS "users_temp_select" ON users;
DROP POLICY IF EXISTS "group_admins_manage_group_users" ON users;
DROP POLICY IF EXISTS "users_view_own_and_group" ON users;

-- Admins de grupo podem gerenciar usuários do próprio grupo
CREATE POLICY "group_admins_manage_group_users" ON users
  FOR ALL
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = users.id
        AND user_is_group_admin(auth.uid(), p.group_id)
    ) OR
    id = auth.uid()
  )
  WITH CHECK (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = users.id
        AND user_is_group_admin(auth.uid(), p.group_id)
    )
  );

-- Usuários podem ver próprio perfil, responsáveis e do mesmo grupo
CREATE POLICY "users_view_own_and_group" ON users
  FOR SELECT
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = users.id
        AND user_is_group_admin(auth.uid(), p.group_id)
    ) OR
    id = auth.uid() OR
    responsible_id = auth.uid()
  );

-- ====================================
-- TABELA: paees - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "admins_manage_paees" ON paees;
DROP POLICY IF EXISTS "admins_see_all_paees" ON paees;
DROP POLICY IF EXISTS "Admins can delete PAEEs" ON paees;
DROP POLICY IF EXISTS "Admins can insert PAEEs" ON paees;
DROP POLICY IF EXISTS "Authorized users can update PAEEs" ON paees;
DROP POLICY IF EXISTS "group_admins_manage_paees" ON paees;

CREATE POLICY "group_admins_manage_paees" ON paees
  FOR ALL
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    user_is_group_admin(auth.uid(), group_id) OR
    user_can_view_paee(auth.uid(), id)
  )
  WITH CHECK (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    user_is_group_admin(auth.uid(), group_id)
  );

-- ====================================
-- TABELA: peis - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "admins_manage_peis" ON peis;
DROP POLICY IF EXISTS "admins_see_all_peis" ON peis;
DROP POLICY IF EXISTS "Admins can delete PEIs" ON peis;
DROP POLICY IF EXISTS "Authorized users can insert PEIs" ON peis;
DROP POLICY IF EXISTS "Authorized users can update PEIs" ON peis;
DROP POLICY IF EXISTS "group_admins_manage_peis" ON peis;

CREATE POLICY "group_admins_manage_peis" ON peis
  FOR ALL
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = peis.paee_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    coordinator_id = auth.uid() OR
    EXISTS (
      SELECT 1 FROM courses c
      WHERE c.id = peis.course_id
        AND c.coordenador_id = auth.uid()
    )
  )
  WITH CHECK (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = peis.paee_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    coordinator_id = auth.uid()
  );

-- ====================================
-- TABELA: paee_modules - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "paee_modules_modify_policy" ON paee_modules;
DROP POLICY IF EXISTS "paee_modules_select_policy" ON paee_modules;
DROP POLICY IF EXISTS "group_admins_manage_paee_modules" ON paee_modules;

CREATE POLICY "group_admins_manage_paee_modules" ON paee_modules
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = paee_modules.paee_id
        AND user_is_group_admin(auth.uid(), p.group_id)
    ) OR
    user_can_view_paee_by_teaching(get_current_user_email(), paee_id)
  )
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM paees p
      WHERE p.id = paee_modules.paee_id
        AND user_is_group_admin(auth.uid(), p.group_id)
    ) OR
    user_can_view_paee_by_teaching(get_current_user_email(), paee_id)
  );

-- ====================================
-- TABELA: pei_modules - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "pei_modules_insert_policy" ON pei_modules;
DROP POLICY IF EXISTS "pei_modules_select_policy" ON pei_modules;
DROP POLICY IF EXISTS "pei_modules_update_policy" ON pei_modules;
DROP POLICY IF EXISTS "group_admins_manage_pei_modules" ON pei_modules;

CREATE POLICY "group_admins_manage_pei_modules" ON pei_modules
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = pei_modules.pei_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    user_can_access_pei(get_current_user_email(), pei_id)
  )
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = pei_modules.pei_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    user_can_access_pei(get_current_user_email(), pei_id)
  );

-- ====================================
-- TABELA: peas - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "admins_delete_peas" ON peas;
DROP POLICY IF EXISTS "group_admins_manage_peas" ON peas;

CREATE POLICY "group_admins_manage_peas" ON peas
  FOR DELETE
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM pei_disciplines pd
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pd.id = peas.pei_discipline_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )
  );

-- ====================================
-- TABELA: rais - LIMPAR E CRIAR
-- ====================================
DROP POLICY IF EXISTS "group_admins_view_rais" ON rais;

CREATE POLICY "group_admins_view_rais" ON rais
  FOR SELECT
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM peas p
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE p.id = rais.pea_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    can_view_rai(get_current_user_id(), id)
  );

-- ====================================
-- TABELA: rai_modules - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "rai_modules_basic_select" ON rai_modules;
DROP POLICY IF EXISTS "rai_modules_temp_select" ON rai_modules;
DROP POLICY IF EXISTS "group_admins_manage_rai_modules" ON rai_modules;

CREATE POLICY "group_admins_manage_rai_modules" ON rai_modules
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      JOIN pei_disciplines pd ON pd.id = p.pei_discipline_id
      JOIN peis pei ON pei.id = pd.pei_id
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE r.id = rai_modules.rai_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    EXISTS (
      SELECT 1 FROM rais r
      JOIN peas p ON p.id = r.pea_id
      WHERE r.id = rai_modules.rai_id
        AND p.teacher_id = auth.uid()
    )
  );

-- ====================================
-- TABELA: courses - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "courses_basic_select" ON courses;
DROP POLICY IF EXISTS "courses_temp_select" ON courses;
DROP POLICY IF EXISTS "group_admins_manage_courses" ON courses;

CREATE POLICY "group_admins_manage_courses" ON courses
  FOR ALL
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    user_is_group_admin(auth.uid(), group_id) OR
    coordenador_id = auth.uid()
  )
  WITH CHECK (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    user_is_group_admin(auth.uid(), group_id)
  );

-- ====================================
-- TABELA: disciplines - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "admins_manage_disciplines" ON disciplines;
DROP POLICY IF EXISTS "admins_see_all_disciplines" ON disciplines;
DROP POLICY IF EXISTS "group_admins_manage_disciplines" ON disciplines;

CREATE POLICY "group_admins_manage_disciplines" ON disciplines
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    user_is_group_admin(auth.uid(), group_id) OR
    has_role(auth.uid(), 'clai_admin'::app_role)
  )
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    user_is_group_admin(auth.uid(), group_id) OR
    has_role(auth.uid(), 'clai_admin'::app_role)
  );

-- ====================================
-- TABELA: user_bonds - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "user_bonds_basic_select" ON user_bonds;
DROP POLICY IF EXISTS "user_bonds_temp_select" ON user_bonds;
DROP POLICY IF EXISTS "group_admins_manage_user_bonds" ON user_bonds;

CREATE POLICY "group_admins_manage_user_bonds" ON user_bonds
  FOR ALL
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = user_bonds.user_id
        AND user_is_group_admin(auth.uid(), p.group_id)
    ) OR
    user_id = auth.uid()
  )
  WITH CHECK (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    EXISTS (
      SELECT 1 FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = user_bonds.user_id
        AND user_is_group_admin(auth.uid(), p.group_id)
    )
  );

-- ====================================
-- TABELA: user_disciplines - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "user_disciplines_select_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_insert_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_update_policy" ON user_disciplines;
DROP POLICY IF EXISTS "user_disciplines_delete_policy" ON user_disciplines;
DROP POLICY IF EXISTS "group_admins_manage_user_disciplines" ON user_disciplines;

CREATE POLICY "group_admins_manage_user_disciplines" ON user_disciplines
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    user_is_group_admin(auth.uid(), group_id) OR
    user_id = auth.uid()
  )
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    user_is_group_admin(auth.uid(), group_id)
  );

-- ====================================
-- TABELA: pei_disciplines - LIMPAR E CRIAR
-- ====================================
DROP POLICY IF EXISTS "group_admins_manage_pei_disciplines" ON pei_disciplines;

CREATE POLICY "group_admins_manage_pei_disciplines" ON pei_disciplines
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = pei_disciplines.pei_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    can_view_pei_discipline(get_current_user_id(), id)
  );

-- ====================================
-- TABELA: deadline_alerts - LIMPAR TODAS
-- ====================================
DROP POLICY IF EXISTS "deadline_alerts_basic_select" ON deadline_alerts;
DROP POLICY IF EXISTS "deadline_alerts_temp_select" ON deadline_alerts;
DROP POLICY IF EXISTS "group_admins_view_deadline_alerts" ON deadline_alerts;

CREATE POLICY "group_admins_view_deadline_alerts" ON deadline_alerts
  FOR SELECT
  USING (
    is_system_admin((auth.jwt() ->> 'email'::text)) OR
    coordenador_id = auth.uid() OR
    responsavel_id = auth.uid() OR
    EXISTS (
      SELECT 1 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE (up.user_id = deadline_alerts.coordenador_id OR up.user_id = deadline_alerts.responsavel_id)
        AND user_is_group_admin(auth.uid(), p.group_id)
    )
  );

-- ====================================
-- TABELA: pei_discipline_removal_log - LIMPAR E CRIAR
-- ====================================
DROP POLICY IF EXISTS "admins_view_removal_log" ON pei_discipline_removal_log;
DROP POLICY IF EXISTS "group_admins_view_removal_log" ON pei_discipline_removal_log;

CREATE POLICY "group_admins_view_removal_log" ON pei_discipline_removal_log
  FOR SELECT
  USING (
    is_system_admin(get_current_user_email()) OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = pei_discipline_removal_log.pei_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    EXISTS (
      SELECT 1 FROM peis pei
      JOIN courses c ON c.id = pei.course_id
      WHERE pei.id = pei_discipline_removal_log.pei_id
        AND c.coordenador_id = auth.uid()
    )
  );

-- ====================================
-- TABELA: paee_authorization_history - LIMPAR E CRIAR
-- ====================================
DROP POLICY IF EXISTS "admins_view_auth_history" ON paee_authorization_history;
DROP POLICY IF EXISTS "group_admins_view_auth_history" ON paee_authorization_history;

CREATE POLICY "group_admins_view_auth_history" ON paee_authorization_history
  FOR SELECT
  USING (
    is_system_admin(get_current_user_email()) OR
    has_role(auth.uid(), 'clai_admin'::app_role) OR
    EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = paee_authorization_history.paee_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ) OR
    authorized_by = auth.uid() OR
    EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = paee_authorization_history.paee_id
        AND pa.student_id = auth.uid()
    )
  );

-- ====================================
-- TABELA: document_comments - LIMPAR E CRIAR
-- ====================================
DROP POLICY IF EXISTS "group_admins_view_comments" ON document_comments;
DROP POLICY IF EXISTS "group_admins_manage_comments" ON document_comments;

CREATE POLICY "group_admins_view_comments" ON document_comments
  FOR SELECT
  USING (
    is_system_admin(get_current_user_email()) OR
    user_id = auth.uid() OR
    (document_type = 'paee' AND EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = document_comments.document_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )) OR
    (document_type = 'pei' AND EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = document_comments.document_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )) OR
    (document_type = 'pea' AND user_is_pea_discipline_teacher(auth.uid(), document_id)) OR
    (document_type = 'pei' AND user_can_access_pei(get_current_user_email(), document_id)) OR
    (document_type = 'rai' AND user_is_rai_teacher(get_current_user_email(), document_id))
  );

CREATE POLICY "group_admins_manage_comments" ON document_comments
  FOR ALL
  USING (
    is_system_admin(get_current_user_email()) OR
    user_id = auth.uid() OR
    (document_type = 'paee' AND EXISTS (
      SELECT 1 FROM paees pa
      WHERE pa.id = document_comments.document_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    )) OR
    (document_type = 'pei' AND EXISTS (
      SELECT 1 FROM peis pei
      JOIN paees pa ON pa.id = pei.paee_id
      WHERE pei.id = document_comments.document_id
        AND user_is_group_admin(auth.uid(), pa.group_id)
    ))
  )
  WITH CHECK (
    is_system_admin(get_current_user_email()) OR
    user_id = auth.uid()
  );