-- Política para admins de grupo verem user_bonds dos estudantes do grupo
CREATE POLICY "group_admins_view_group_user_bonds"
ON user_bonds
FOR SELECT
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      AND EXISTS (
        SELECT 1
        FROM user_profiles up2
        JOIN profiles p2 ON p2.id = up2.profile_id
        WHERE up2.user_id = user_bonds.user_id
          AND p2.group_id = g.id
      )
  )
  OR
  user_bonds.user_id = auth.uid()
);

-- Política para admins de grupo verem todas as disciplines
CREATE POLICY "group_admins_view_all_disciplines"
ON disciplines
FOR SELECT
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI', 'Coordenadores de Cursos')
  )
);

-- Política para admins de grupo verem courses do grupo
CREATE POLICY "group_admins_view_group_courses"
ON courses
FOR SELECT
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      AND p.group_id = courses.group_id
  )
  OR
  courses.coordenador_id = auth.uid()
);

-- Política para admins de grupo verem course_periods dos cursos do grupo
CREATE POLICY "group_admins_view_group_course_periods"
ON course_periods
FOR SELECT
TO public
USING (
  is_system_admin((auth.jwt() ->> 'email'::text))
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN courses c ON c.group_id = p.group_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      AND c.id = course_periods.course_id
  )
  OR
  EXISTS (
    SELECT 1
    FROM courses c
    WHERE c.id = course_periods.course_id
      AND c.coordenador_id = auth.uid()
  )
);