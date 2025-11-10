-- FASE 1: Criar Funções Security Definer (sem recursão)

-- Função 1: Obter ID do usuário atual de forma segura
CREATE OR REPLACE FUNCTION get_current_user_id()
RETURNS uuid
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM users 
  WHERE email = (auth.jwt() ->> 'email')
  LIMIT 1;
$$;

-- Função 2: Obter IDs dos estudantes menores vinculados ao responsável
CREATE OR REPLACE FUNCTION get_user_minor_students(p_user_id uuid)
RETURNS TABLE(student_id uuid)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT id FROM users 
  WHERE responsible_id = p_user_id;
$$;

-- FASE 2: Remover Políticas RLS Recursivas Problemáticas

DROP POLICY IF EXISTS "Estudante pode ver seu próprio PAEE" ON paees;
DROP POLICY IF EXISTS "Estudantes e responsáveis podem ver PAEEs" ON paees;
DROP POLICY IF EXISTS "Responsáveis veem PAEEs apenas de estudantes vinculados" ON paees;
DROP POLICY IF EXISTS "Responsável pode ver PAEE do estudante" ON paees;

-- FASE 3: Criar Políticas RLS NÃO-RECURSIVAS usando Security Definer

-- Política 1: Estudante vê seu próprio PAEE (SEM recursão)
CREATE POLICY "Estudante pode ver próprio PAEE (sem recursão)"
ON paees FOR SELECT
USING (student_id = get_current_user_id());

-- Política 2: Responsável vê PAEEs dos menores vinculados (SEM recursão)
CREATE POLICY "Responsável vê PAEEs de menores (sem recursão)"
ON paees FOR SELECT
USING (
  student_id IN (
    SELECT student_id 
    FROM get_user_minor_students(get_current_user_id())
  )
);