-- ========================================
-- FASE 1: Corrigir função de auditoria e RLS da tabela users
-- ========================================

-- 1. Dropar e recriar get_user_permissions_audit_report com estrutura corrigida
drop function if exists get_user_permissions_audit_report(uuid, uuid);

create or replace function get_user_permissions_audit_report(
  filter_user_id uuid default null,
  filter_group_id uuid default null
)
returns table (
  user_id uuid,
  user_email text,
  user_name text,
  user_type text,
  cached_permissions text[],
  actual_permissions text[],
  cached_is_system_admin boolean,
  actual_is_system_admin boolean,
  cached_is_administracao_geral boolean,
  actual_is_administracao_geral boolean,
  profile_count integer,
  group_count integer,
  has_permission_mismatch boolean,
  has_admin_flag_mismatch boolean,
  missing_cache boolean
)
language plpgsql
security definer
as $$
begin
  return query
  select 
    u.id as user_id,
    u.email as user_email,
    u.name as user_name,
    u.type as user_type,
    
    -- Cached permissions
    coalesce(upc.permissions, array[]::text[]) as cached_permissions,
    
    -- Actual permissions via get_user_permissions
    coalesce(
      array(
        select permission::text 
        from get_user_permissions(u.email)
      ),
      array[]::text[]
    ) as actual_permissions,
    
    -- Cached admin flags
    coalesce(upc.is_system_admin, false) as cached_is_system_admin,
    coalesce(upc.is_administracao_geral, false) as cached_is_administracao_geral,
    
    -- Actual admin flags
    is_system_admin(u.email) as actual_is_system_admin,
    is_administracao_geral_admin(u.email) as actual_is_administracao_geral,
    
    -- Profile/group counts
    coalesce(
      (select count(*)::integer from user_profiles up where up.user_id = u.id),
      0
    ) as profile_count,
    coalesce(
      (select count(distinct p.group_id)::integer 
       from user_profiles up 
       join profiles p on p.id = up.profile_id 
       where up.user_id = u.id),
      0
    ) as group_count,
    
    -- Inconsistency flags
    (
      coalesce(upc.permissions, array[]::text[]) != 
      coalesce(
        array(select permission::text from get_user_permissions(u.email)),
        array[]::text[]
      )
    ) as has_permission_mismatch,
    
    (
      coalesce(upc.is_system_admin, false) != is_system_admin(u.email)
      or coalesce(upc.is_administracao_geral, false) != is_administracao_geral_admin(u.email)
    ) as has_admin_flag_mismatch,
    
    (upc.user_id is null) as missing_cache
    
  from users u
  left join user_permissions_cache upc on upc.user_id = u.id
  where 
    (filter_user_id is null or u.id = filter_user_id)
    and (
      filter_group_id is null 
      or exists (
        select 1 from user_profiles up2
        join profiles p2 on p2.id = up2.profile_id
        where up2.user_id = u.id and p2.group_id = filter_group_id
      )
    )
  order by u.email;
end;
$$;

-- 2. Ajustar RLS da tabela users para system_admin/Administração Geral

-- Dropar policies antigas de SELECT
drop policy if exists users_view_own_data on users;
drop policy if exists admins_geral_view_all_users on users;
drop policy if exists coordinators_view_course_users on users;
drop policy if exists group_admins_view_group_users on users;

-- Criar UMA policy PERMISSIVE para SELECT
create policy users_select
  on users
  as permissive
  for select
  using (
    -- Próprio usuário
    id = auth.uid()
    OR
    -- System admin / Administração Geral
    is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
    OR
    -- Coordenador do curso (via user_bonds)
    exists (
      select 1 from user_bonds ub
      join courses c on c.id = ub.course_id
      where ub.user_id = users.id
        and c.coordenador_id = auth.uid()
    )
    OR
    -- Admin de grupo
    exists (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = users.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE
        up_viewer.user_id = auth.uid()
        AND p_viewer.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- 3. Criar RPCs seguras para acesso a dados de usuários

-- RPC: Buscar usuários por lista de IDs (para módulos/relatórios)
create or replace function get_users_by_ids(user_ids uuid[])
returns table (
  id uuid,
  name text,
  email text,
  type text,
  identifier text
)
language plpgsql
security definer
as $$
begin
  return query
  select 
    u.id,
    u.name,
    u.email,
    u.type,
    u.identifier
  from users u
  where u.id = any(user_ids)
    and (
      -- Mesmo usuário
      u.id = auth.uid()
      OR
      -- Admin geral
      is_administracao_geral_admin((
        select email from auth.users where id = auth.uid()
      )::text)
      OR
      -- Coordenador do curso do usuário
      exists (
        select 1 from user_bonds ub
        join courses c on c.id = ub.course_id
        where ub.user_id = u.id
          and c.coordenador_id = auth.uid()
      )
      OR
      -- Admin de grupo
      exists (
        SELECT 1
        FROM user_profiles up_viewer
        JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
        JOIN user_profiles up_target ON up_target.user_id = u.id
        JOIN profiles p_target ON p_target.id = up_target.profile_id
        WHERE
          up_viewer.user_id = auth.uid()
          AND p_viewer.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
          AND p_viewer.group_id = p_target.group_id
      )
    );
end;
$$;

-- View: Professores (para seletores)
create or replace view view_active_teachers as
select 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type
from users u
where 
  u.type = 'Docente'
  and (
    -- Admin geral pode ver todos
    is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
    OR
    -- Coordenador pode ver professores dos seus cursos
    exists (
      select 1 from user_bonds ub
      join courses c on c.id = ub.course_id
      where ub.user_id = u.id
        and c.coordenador_id = auth.uid()
    )
    OR
    -- Admin de grupo pode ver professores do grupo
    exists (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE
        up_viewer.user_id = auth.uid()
        AND p_viewer.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- View: Estudantes (para seletores)
create or replace view view_active_students as
select 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type,
  u.birth_date
from users u
where 
  u.type = 'Estudante'
  and (
    -- Próprio estudante
    u.id = auth.uid()
    OR
    -- Admin geral
    is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
    OR
    -- Coordenador
    exists (
      select 1 from user_bonds ub
      join courses c on c.id = ub.course_id
      where ub.user_id = u.id
        and c.coordenador_id = auth.uid()
    )
    OR
    -- Admin de grupo
    exists (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE
        up_viewer.user_id = auth.uid()
        AND p_viewer.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- View: Responsáveis (para seletores)
create or replace view view_responsibles as
select 
  u.id,
  u.name,
  u.email,
  u.identifier,
  u.type
from users u
where 
  u.type = 'Responsável'
  and (
    -- Próprio responsável
    u.id = auth.uid()
    OR
    -- Admin geral
    is_administracao_geral_admin((
      select email from auth.users where id = auth.uid()
    )::text)
    OR
    -- Admin de grupo
    exists (
      SELECT 1
      FROM user_profiles up_viewer
      JOIN profiles p_viewer ON p_viewer.id = up_viewer.profile_id
      JOIN user_profiles up_target ON up_target.user_id = u.id
      JOIN profiles p_target ON p_target.id = up_target.profile_id
      WHERE
        up_viewer.user_id = auth.uid()
        AND p_viewer.name = ANY (ARRAY['Administrador','Administradores','CLAI'])
        AND p_viewer.group_id = p_target.group_id
    )
  );

-- ========================================
-- RESULTADO ESPERADO:
-- - Função de auditoria corrigida e funcionando
-- - Bruno (system_admin) consegue fazer SELECT em users
-- - RPCs e views criadas para uso seguro no frontend
-- ========================================