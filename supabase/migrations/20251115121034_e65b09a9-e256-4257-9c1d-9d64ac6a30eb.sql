-- ========================================
-- CORREÇÃO 1: Atualizar group_id da disciplina incorreta
-- ========================================

-- Atualizar a disciplina que está no grupo "Administração Geral" para "João Pessoa"
UPDATE disciplines
SET group_id = (SELECT id FROM groups WHERE name = 'João Pessoa' LIMIT 1)
WHERE group_id = (SELECT id FROM groups WHERE name = 'Administração Geral' LIMIT 1);

-- ========================================
-- CORREÇÃO 2: Atualizar política RLS para Administração Geral
-- ========================================

-- Remover a política antiga
DROP POLICY IF EXISTS "group_admins_view_all_disciplines" ON disciplines;

-- Criar nova política que permite membros da Administração Geral verem todas as disciplinas
CREATE POLICY "group_admins_view_all_disciplines" ON disciplines
FOR SELECT
USING (
  is_system_admin((auth.jwt() ->> 'email'::text)) 
  OR is_administracao_geral_admin((auth.jwt() ->> 'email'::text))
  OR (EXISTS ( 
    SELECT 1
    FROM (user_profiles up
      JOIN profiles p ON ((p.id = up.profile_id)))
    WHERE ((up.user_id = auth.uid()) 
      AND (p.name = ANY (ARRAY['Administradores'::text, 'CLAI'::text, 'Coordenadores de Cursos'::text]))
      AND (p.group_id = disciplines.group_id))
  ))
);