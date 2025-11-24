-- ========================================
-- Permitir Admin de Grupo e CLAI verem disciplinas do grupo
-- Data: 2025-11-23
-- Complementa a política em users para completar a cadeia de permissões
-- ========================================

-- Política SEGURA: Só usa user_profiles + profiles (SEM user_bonds ou courses)
CREATE POLICY "group_admins_view_group_disciplines_safe"
ON disciplines
FOR SELECT
TO authenticated
USING (
  -- Admin de Grupo ou CLAI podem ver disciplinas do mesmo grupo
  EXISTS (
    SELECT 1
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = auth.uid()
      AND p.name IN ('Administradores', 'CLAI')
      AND p.group_id = disciplines.group_id
  )
);

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Alysson (Admin JP): Vê disciplinas de JP no dialog
-- ✅ Jacqueline (CLAI JP): Vê disciplinas de JP no dialog
-- ❌ JP NÃO vê disciplinas de CG (isolamento mantido)
-- ✅ Bruno (Admin Geral): Sem regressões
-- ✅ Coordenadores: Sem regressões
-- ✅ SEM RECURSÃO: Só usa user_profiles + profiles
-- ========================================