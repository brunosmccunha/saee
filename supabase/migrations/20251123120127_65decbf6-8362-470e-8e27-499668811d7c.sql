-- ✅ CORREÇÃO FINAL: Garantir que Administração Geral pode editar pei_modules
-- A política estava verificando user_can_edit_pei, mas o problema é que precisamos
-- também garantir que system admins e Administração Geral passem na RLS de pei_modules

-- 1️⃣ Atualizar policy de UPDATE em pei_modules
DROP POLICY IF EXISTS "pei_modules_update" ON public.pei_modules;

CREATE POLICY "pei_modules_update" 
ON public.pei_modules
FOR UPDATE
USING (
  -- System admin pode atualizar qualquer módulo
  is_system_admin(auth.uid())
  OR
  -- Usuários com permissão edit_pei podem atualizar
  user_can_edit_pei(pei_id)
  OR
  -- ADICIONAL: Administração Geral tem acesso direto
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND g.name = 'Administração Geral'
      AND p.name = 'Administradores'
  )
);

-- 2️⃣ Mesma lógica para INSERT
DROP POLICY IF EXISTS "pei_modules_insert" ON public.pei_modules;

CREATE POLICY "pei_modules_insert" 
ON public.pei_modules
FOR INSERT
WITH CHECK (
  is_system_admin(auth.uid())
  OR
  user_can_edit_pei(pei_id)
  OR
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    JOIN groups g ON g.id = p.group_id
    WHERE up.user_id = auth.uid()
      AND g.name = 'Administração Geral'
      AND p.name = 'Administradores'
  )
);