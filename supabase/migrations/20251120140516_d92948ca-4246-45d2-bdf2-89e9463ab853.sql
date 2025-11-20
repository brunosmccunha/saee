-- Migration: Permitir docentes visualizarem courses onde têm disciplinas
-- Objetivo: Corrigir erro 406 ao buscar courses em PAEEPEIs

-- Adicionar policy para docentes verem seus courses
CREATE POLICY "teachers_view_assigned_courses" 
ON public.courses 
FOR SELECT 
USING (
  -- Admin pode ver tudo (já existe policy)
  is_system_admin(auth.uid())
  OR
  -- Coordenador do curso
  coordenador_id = auth.uid()
  OR
  -- Admins do grupo
  EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.group_id = courses.group_id
      AND p.name IN ('Administradores', 'CLAI')
  )
  OR
  -- NOVO: Docente que tem disciplinas neste curso
  EXISTS (
    SELECT 1 FROM course_disciplines cd
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    WHERE cd.course_period_id IN (
      SELECT id FROM course_periods WHERE course_id = courses.id
    )
    AND ud.user_id = auth.uid()
    AND ud.active = true
    AND cd.active = true
  )
);