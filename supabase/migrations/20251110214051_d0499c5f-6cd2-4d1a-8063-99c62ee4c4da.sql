-- FASE 1: Corrigir RLS de peas (eliminar recursão infinita)

-- 1.1 Criar Security Definer Function para verificar se é teacher do PEA
CREATE OR REPLACE FUNCTION is_pea_teacher(p_user_id uuid, p_pea_id uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM peas 
    WHERE id = p_pea_id AND teacher_id = p_user_id
  );
$$;

-- 1.2 Remover política RLS recursiva problemática
DROP POLICY IF EXISTS "Usuários autorizados podem ver PEAs" ON peas;
DROP POLICY IF EXISTS "Docentes podem ver PEAs que lecionam" ON peas;

-- 1.3 Criar políticas RLS NÃO-RECURSIVAS usando Security Definer

-- Política 1: Professor vê seus próprios PEAs
CREATE POLICY "Professor vê próprios PEAs"
ON peas FOR SELECT
USING (teacher_id = get_current_user_id());

-- Política 2: Administrador vê todos os PEAs
CREATE POLICY "Admin vê todos PEAs"
ON peas FOR SELECT
USING (is_system_admin((auth.jwt() ->> 'email')));

-- Política 3: Coordenador vê PEAs do seu curso
CREATE POLICY "Coordenador vê PEAs do curso"
ON peas FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN courses c ON c.id = pei.course_id
    WHERE pd.id = peas.pei_discipline_id
      AND c.coordenador_id = get_current_user_id()
  )
);

-- Política 4: Responsável vê PEAs dos menores vinculados
CREATE POLICY "Responsável vê PEAs de menores"
ON peas FOR SELECT
USING (
  EXISTS (
    SELECT 1 FROM pei_disciplines pd
    JOIN peis pei ON pei.id = pd.pei_id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pd.id = peas.pei_discipline_id
      AND pa.student_id IN (
        SELECT student_id 
        FROM get_user_minor_students(get_current_user_id())
      )
  )
);