-- ========================================
-- CRIAR FUNÇÃO SECURITY DEFINER PARA BYPASSAR RLS ANINHADO
-- ========================================

-- Função para verificar se usuário atual é responsável por um estudante
CREATE OR REPLACE FUNCTION public.check_is_responsible_for_student(student_uuid uuid)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.users
    WHERE id = student_uuid
      AND responsible_id = auth.uid()
  );
$$;

-- Comentário explicativo
COMMENT ON FUNCTION public.check_is_responsible_for_student(uuid) IS
'Verifica se o usuário autenticado é responsável pelo estudante especificado.
SECURITY DEFINER bypassa RLS para evitar recursão infinita em policies aninhadas.';

-- ========================================
-- ATUALIZAR POLICY PAEES PARA USAR FUNÇÃO SECURITY DEFINER
-- ========================================

DROP POLICY IF EXISTS "unified_paees_access" ON public.paees;

CREATE POLICY "unified_paees_access" ON public.paees
FOR SELECT
USING (
  -- Admin global vê todos
  is_system_admin(auth.uid())
  
  -- Admin de grupo vê PAEEs do grupo
  OR user_is_group_admin(auth.uid(), group_id)
  
  -- Estudante vê próprio PAEE
  OR (student_id = auth.uid())
  
  -- ✅ CORREÇÃO: Usar função SECURITY DEFINER para bypassar RLS aninhado
  OR public.check_is_responsible_for_student(student_id)
  
  -- CLAI do grupo
  OR (EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name = 'CLAI'
      AND p.group_id = paees.group_id
  ))
  
  -- Coordenador do curso (via PEIs)
  OR (EXISTS (
    SELECT 1
    FROM peis pei
    JOIN courses c ON c.id = pei.course_id
    WHERE pei.paee_id = paees.id
      AND c.coordenador_id = auth.uid()
  ))
  
  -- Professor da disciplina (via PEIs -> PEI Disciplines -> PEAs)
  OR (EXISTS (
    SELECT 1
    FROM peis pei
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN peas pea ON pea.pei_discipline_id = pd.id
    WHERE pei.paee_id = paees.id
      AND pea.teacher_id = auth.uid()
  ))
);

-- Comentário explicativo
COMMENT ON POLICY "unified_paees_access" ON public.paees IS
'Permite acesso a PAEEs para:
- Admins globais e de grupo
- Estudante (próprio PAEE)
- Responsável (PAEEs de estudantes menores) - USA FUNÇÃO SECURITY DEFINER
- CLAI do grupo
- Coordenadores de curso
- Professores de disciplinas';