-- ========================================
-- ROLLBACK EMERGENCIAL: Remover políticas RLS com recursão infinita
-- Data: 2025-11-23
-- Problema: Políticas causando erro 500 em /cursos para TODOS os usuários
-- ========================================

-- Remover política problemática que causa recursão infinita em users
-- (users → user_bonds → courses → users = LOOP)
DROP POLICY IF EXISTS "group_admins_view_group_staff" ON users;

-- Remover política relacionada em disciplines (consistência)
DROP POLICY IF EXISTS "group_admins_view_group_disciplines" ON disciplines;

-- ========================================
-- RESULTADO ESPERADO:
-- ✅ Admin Geral (Bruno): Vê todos os cursos normalmente
-- ✅ Coordenadores: Veem seus cursos normalmente  
-- ⚠️ Admin de Grupo/CLAI: Funcionalidade limitada temporariamente
-- ========================================