-- Corrigir política RLS de SELECT para permitir admins verem todos os vínculos
drop policy if exists "Usuários podem ver seus próprios vínculos" on user_bonds;

create policy "Usuários podem ver seus próprios vínculos e admins veem tudo"
on user_bonds for select
using (
  user_id = (select id from users where email = auth.jwt() ->> 'email')
  or is_system_admin(auth.jwt() ->> 'email')
);

-- Atualizar política de UPDATE para permitir admins editarem vínculos
drop policy if exists "Admins podem atualizar vínculos" on user_bonds;

create policy "Admins podem atualizar vínculos"
on user_bonds for update
using (is_system_admin(auth.jwt() ->> 'email'))
with check (is_system_admin(auth.jwt() ->> 'email'));