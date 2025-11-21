-- ========================================
-- CORREÇÃO RLS: user_bonds - Permitir SELECT com OR em vez de AND
-- ========================================

-- 1. Dropar a policy RESTRICTIVE que bloqueia SELECT
drop policy if exists group_admins_manage_group_bonds on user_bonds;

-- 2. Recriar policy RESTRICTIVE apenas para INSERT/UPDATE/DELETE (não afeta SELECT)
create policy group_admins_manage_group_bonds
  on user_bonds
  as restrictive
  for all
  using (
    -- Condição para modificações: admin de grupo pode gerenciar bonds de usuários do grupo
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN users u ON u.id = user_bonds.user_id
      WHERE
        up.user_id = auth.uid()
        AND p.name = ANY (ARRAY['Administrador','Administradores'])
        AND p.group_id IN (
          SELECT p2.group_id
          FROM user_profiles up2
          JOIN profiles p2 ON p2.id = up2.profile_id
          WHERE up2.user_id = u.id
        )
    )
    OR
    -- OU: é o próprio usuário
    user_bonds.user_id = auth.uid()
    OR
    -- OU: é admin geral/system_admin
    is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
  )
  with check (
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN users u ON u.id = user_bonds.user_id
      WHERE
        up.user_id = auth.uid()
        AND p.name = ANY (ARRAY['Administrador','Administradores'])
        AND p.group_id IN (
          SELECT p2.group_id
          FROM user_profiles up2
          JOIN profiles p2 ON p2.id = up2.profile_id
          WHERE up2.user_id = u.id
        )
    )
    OR user_bonds.user_id = auth.uid()
    OR is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
  );

-- 3. Dropar policies antigas de SELECT se existirem
drop policy if exists admins_geral_view_all_user_bonds on user_bonds;
drop policy if exists coordinators_view_course_bonds on user_bonds;
drop policy if exists group_admins_view_group_bonds on user_bonds;
drop policy if exists users_view_own_bonds on user_bonds;

-- 4. Criar UMA policy PERMISSIVE para SELECT com todas as condições em OR
create policy user_bonds_select
  on user_bonds
  as permissive
  for select
  using (
    -- Pode ver se for o próprio usuário
    user_id = auth.uid()
    OR
    -- OU se for admin geral/system_admin
    is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
    OR
    -- OU se for coordenador do curso do vínculo
    (
      course_id is not null
      and exists (
        select 1 from courses c
        where c.id = user_bonds.course_id
          and c.coordenador_id = auth.uid()
      )
    )
    OR
    -- OU se for admin de grupo (Administrador, CLAI)
    EXISTS (
      SELECT 1
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      JOIN users u ON u.id = user_bonds.user_id
      WHERE
        up.user_id = auth.uid()
        AND p.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
        AND p.group_id IN (
          SELECT p2.group_id
          FROM user_profiles up2
          JOIN profiles p2 ON p2.id = up2.profile_id
          WHERE up2.user_id = u.id
        )
    )
  );

-- ========================================
-- RESULTADO ESPERADO:
-- - Bruno (system_admin) → vê todos os bonds via is_administracao_geral_admin
-- - Usuários comuns → veem apenas seus próprios bonds
-- - Coordenadores → veem bonds de alunos dos seus cursos
-- - Admins de grupo → veem bonds de usuários do grupo
-- ========================================