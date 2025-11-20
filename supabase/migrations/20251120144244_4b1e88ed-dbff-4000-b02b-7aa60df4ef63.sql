-- Rollback: Remover policy problemática que causa recursão infinita
DROP POLICY IF EXISTS "teachers_view_assigned_courses" ON public.courses;

-- Criar function SECURITY DEFINER para verificar se usuário é docente do curso
-- Isso evita recursão pois a function executa com privilégios elevados
CREATE OR REPLACE FUNCTION public.is_teacher_of_course(_user_id uuid, _course_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 
    FROM course_disciplines cd
    JOIN user_disciplines ud ON ud.discipline_id = cd.discipline_id
    JOIN course_periods cp ON cp.id = cd.course_period_id
    WHERE cp.course_id = _course_id
      AND ud.user_id = _user_id
      AND ud.active = true
      AND cd.active = true
  )
$$;

-- Criar nova policy segura usando a function
CREATE POLICY "teachers_view_assigned_courses_secure" 
ON public.courses 
FOR SELECT 
USING (
  -- Admin pode ver tudo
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
  -- Docente que tem disciplinas neste curso (usando function segura)
  is_teacher_of_course(auth.uid(), courses.id)
);