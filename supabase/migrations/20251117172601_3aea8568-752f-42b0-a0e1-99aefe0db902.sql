-- ========================================
-- ROLLBACK COMPLETO: REVERTER MUDANÇAS RLS
-- ========================================

-- 1. REMOVER POLICY QUE USA A FUNÇÃO (PRIMEIRO)
DROP POLICY IF EXISTS "unified_paees_access" ON public.paees;

-- 2. AGORA REMOVER A FUNÇÃO SECURITY DEFINER
DROP FUNCTION IF EXISTS public.check_is_responsible_for_student(uuid);

-- 3. RESTAURAR POLICY users_read_own_data ORIGINAL
DROP POLICY IF EXISTS "users_read_own_data" ON public.users;

CREATE POLICY "users_read_own_data" ON public.users
FOR SELECT USING (
  auth.uid() = id OR 
  is_system_admin(get_current_user_email())
);

-- 4. RESTAURAR POLICY unified_paees_access ORIGINAL (estado 16/11/2025)
CREATE POLICY "unified_paees_access" ON public.paees
FOR SELECT
USING (
  -- Admin global vê todos
  is_system_admin(auth.uid())
  
  -- Admin de grupo vê PAEEs do grupo
  OR user_is_group_admin(auth.uid(), group_id)
  
  -- Estudante vê próprio PAEE
  OR student_id = auth.uid()
  
  -- Responsável vê PAEEs de estudantes menores (ORIGINAL - SEM SECURITY DEFINER)
  OR EXISTS (
    SELECT 1 FROM users u
    WHERE u.id = paees.student_id
      AND u.responsible_id = auth.uid()
  )
  
  -- CLAI do grupo
  OR EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name = 'CLAI'
      AND p.group_id = paees.group_id
  )
  
  -- Coordenador do curso (via PEIs)
  OR EXISTS (
    SELECT 1 FROM peis p
    WHERE p.paee_id = paees.id
      AND (
        p.coordinator_id = auth.uid()
        OR EXISTS (
          SELECT 1 FROM pei_disciplines pd
          JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
          WHERE pd.pei_id = p.id
            AND ud.user_id = auth.uid()
            AND ud.active = true
        )
      )
  )
);

COMMENT ON POLICY "unified_paees_access" ON public.paees IS
'ROLLBACK: Política restaurada para estado funcional de 16/11/2025.
Permite acesso a PAEEs para admins, estudantes, responsáveis, CLAI, coordenadores e professores.';