-- ========================================
-- REMOVER POLÍTICAS RLS ANTIGAS QUE CAUSAM RECURSÃO
-- ========================================

-- Remover todas as políticas antigas da tabela users que causam recursão
DROP POLICY IF EXISTS "users_view_by_global_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admin" ON public.users;
DROP POLICY IF EXISTS "users_view_own" ON public.users;
DROP POLICY IF EXISTS "users_view_minors_by_guardian" ON public.users;
DROP POLICY IF EXISTS "users_view_student_responsible" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_coordinator" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_teacher" ON public.users;
DROP POLICY IF EXISTS "users_delete_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_insert_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_by_admin" ON public.users;
DROP POLICY IF EXISTS "users_update_own" ON public.users;

-- Verificar se as políticas corretas existem, caso contrário, criá-las
-- (Estas políticas usam funções SECURITY DEFINER que não causam recursão)

-- Política de SELECT
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'users_select_policy'
  ) THEN
    CREATE POLICY "users_select_policy" ON public.users
    FOR SELECT
    USING (
      public.is_global_admin((auth.jwt() ->> 'email'::text))
      OR public.is_group_admin((auth.jwt() ->> 'email'::text), id)
      OR auth.uid()::text = (SELECT id::text FROM public.users WHERE email = (auth.jwt() ->> 'email'::text) LIMIT 1)
      OR id = (SELECT responsible_id FROM public.users WHERE email = (auth.jwt() ->> 'email'::text) LIMIT 1)
    );
  END IF;
END $$;

-- Política de INSERT
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'users_insert_policy'
  ) THEN
    CREATE POLICY "users_insert_policy" ON public.users
    FOR INSERT
    WITH CHECK (public.is_global_admin((auth.jwt() ->> 'email'::text)));
  END IF;
END $$;

-- Política de UPDATE
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'users_update_policy'
  ) THEN
    CREATE POLICY "users_update_policy" ON public.users
    FOR UPDATE
    USING (
      public.is_global_admin((auth.jwt() ->> 'email'::text))
      OR public.is_group_admin((auth.jwt() ->> 'email'::text), id)
    );
  END IF;
END $$;

-- Política de DELETE
DO $$
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_policies WHERE tablename = 'users' AND policyname = 'users_delete_policy'
  ) THEN
    CREATE POLICY "users_delete_policy" ON public.users
    FOR DELETE
    USING (public.is_global_admin((auth.jwt() ->> 'email'::text)));
  END IF;
END $$;