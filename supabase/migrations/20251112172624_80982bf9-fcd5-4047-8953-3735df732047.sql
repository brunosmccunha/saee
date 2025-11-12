-- FASE 1: Substituir função antiga mantendo políticas existentes
-- Apenas recria a função com assinatura corrigida

-- 1. Remover função antiga
DROP FUNCTION IF EXISTS public.get_user_minor_students(uuid) CASCADE;

-- 2. Recriar função com assinatura correta
CREATE OR REPLACE FUNCTION public.get_user_minor_students(responsible_user_id uuid)
RETURNS TABLE(student_id uuid)
LANGUAGE sql STABLE SECURITY DEFINER SET search_path = public
AS $$
  SELECT id as student_id FROM users
  WHERE responsible_id = responsible_user_id
    AND birth_date IS NOT NULL
    AND EXTRACT(YEAR FROM AGE(birth_date::timestamp with time zone)) < 18;
$$;

-- 3. Recriar APENAS a política que foi removida pelo CASCADE
CREATE POLICY "Responsável vê PAEEs de menores (sem recursão)"
ON public.paees FOR SELECT TO authenticated
USING (
  student_id IN (SELECT student_id FROM get_user_minor_students(get_current_user_id()))
);