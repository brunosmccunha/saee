-- ============================================
-- CORREÇÃO DEFINITIVA: Eliminar recursão RLS
-- Etapa 1: Criar função e dropar todas as políticas
-- ============================================

-- 1. CRIAR FUNÇÃO SECURITY DEFINER ADICIONAL
-- ============================================

CREATE OR REPLACE FUNCTION public.user_is_paee_student(_user_email text, _paee_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM paees pa
    JOIN users u ON u.id = pa.student_id
    WHERE pa.id = _paee_id AND u.email = _user_email
  )
$$;

-- 2. DROPAR TODAS AS POLÍTICAS PROBLEMÁTICAS
-- ============================================

-- De peis
DROP POLICY IF EXISTS "CLAI e Admins podem ver PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "CLAI pode ver PEIs do grupo" ON peis;
DROP POLICY IF EXISTS "Estudante pode ver seus próprios PEIs" ON peis;
DROP POLICY IF EXISTS "Estudante pode ver seus PEIs" ON peis;
DROP POLICY IF EXISTS "Responsável pode ver PEIs do estudante" ON peis;
DROP POLICY IF EXISTS "Responsáveis podem ver PEIs dos menores" ON peis;
DROP POLICY IF EXISTS "Responsável pode ver PEIs dos menores" ON peis;
DROP POLICY IF EXISTS "Students can view their own peis" ON peis;

-- De paees
DROP POLICY IF EXISTS "Professores podem ver PAEEs dos estudantes que lecionam" ON paees;
DROP POLICY IF EXISTS "Teachers can view paees for students they teach" ON paees;
DROP POLICY IF EXISTS "Professores podem ver PAEEs" ON paees;