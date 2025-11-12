# 🔄 SCRIPTS DE ROLLBACK - EMERGÊNCIA

**⚠️ USE APENAS SE NECESSÁRIO APÓS FALHA NAS FASES 1, 2 ou 3**

---

## 🚨 ROLLBACK RÁPIDO - FASE 1 (Tabela `users`)

Se a FASE 1 falhar, execute este script no SQL Editor:

```sql
-- ========================================
-- ROLLBACK FASE 1: Remover políticas RLS da tabela users
-- ========================================

-- 1. Remover todas as novas políticas
DROP POLICY IF EXISTS "users_view_own_data" ON public.users;
DROP POLICY IF EXISTS "users_view_by_global_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_coordinators" ON public.users;
DROP POLICY IF EXISTS "users_view_students_by_teachers" ON public.users;
DROP POLICY IF EXISTS "users_view_minors_by_responsible" ON public.users;
DROP POLICY IF EXISTS "users_view_teachers_same_course" ON public.users;
DROP POLICY IF EXISTS "users_update_own_data" ON public.users;
DROP POLICY IF EXISTS "users_update_by_admins" ON public.users;
DROP POLICY IF EXISTS "users_insert_by_admins" ON public.users;
DROP POLICY IF EXISTS "users_delete_by_authorized_admins" ON public.users;

-- 2. Criar política temporária permissiva (EMERGÊNCIA)
CREATE POLICY "temp_emergency_allow_all_users" 
ON public.users 
FOR ALL 
TO authenticated 
USING (true)
WITH CHECK (true);

-- 3. Confirmar rollback
SELECT 'ROLLBACK FASE 1 CONCLUÍDO - Sistema em modo emergência' AS status;
```

---

## 🚨 ROLLBACK RÁPIDO - FASE 2 (Tabelas groups/profiles/permissions)

Se a FASE 2 falhar, execute este script no SQL Editor:

```sql
-- ========================================
-- ROLLBACK FASE 2: Remover políticas RLS de gestão de permissões
-- ========================================

-- 1. Remover políticas de groups
DROP POLICY IF EXISTS "groups_select_own_or_global_admin" ON public.groups;
DROP POLICY IF EXISTS "groups_insert_global_admins_only" ON public.groups;
DROP POLICY IF EXISTS "groups_update_own_or_global_admin" ON public.groups;
DROP POLICY IF EXISTS "groups_delete_global_admins_only" ON public.groups;

-- 2. Remover políticas de profiles
DROP POLICY IF EXISTS "profiles_select_own_group" ON public.profiles;
DROP POLICY IF EXISTS "profiles_insert_own_group_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_update_own_group_admin" ON public.profiles;
DROP POLICY IF EXISTS "profiles_delete_own_group_admin" ON public.profiles;

-- 3. Remover políticas de permissions
DROP POLICY IF EXISTS "permissions_select_own_group" ON public.permissions;
DROP POLICY IF EXISTS "permissions_insert_own_group_admin" ON public.permissions;
DROP POLICY IF EXISTS "permissions_update_own_group_admin" ON public.permissions;
DROP POLICY IF EXISTS "permissions_delete_own_group_admin" ON public.permissions;

-- 4. Remover políticas de user_profiles
DROP POLICY IF EXISTS "user_profiles_select_own_or_admins" ON public.user_profiles;
DROP POLICY IF EXISTS "user_profiles_insert_own_group_admin" ON public.user_profiles;
DROP POLICY IF EXISTS "user_profiles_delete_own_group_admin" ON public.user_profiles;

-- 5. Criar políticas temporárias permissivas (EMERGÊNCIA)
CREATE POLICY "temp_emergency_allow_all_groups" ON public.groups FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "temp_emergency_allow_all_profiles" ON public.profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "temp_emergency_allow_all_permissions" ON public.permissions FOR ALL TO authenticated USING (true) WITH CHECK (true);
CREATE POLICY "temp_emergency_allow_all_user_profiles" ON public.user_profiles FOR ALL TO authenticated USING (true) WITH CHECK (true);

-- 6. Confirmar rollback
SELECT 'ROLLBACK FASE 2 CONCLUÍDO - FASE 1 mantida, FASE 2 revertida' AS status;
```

---

## 🚨 ROLLBACK RÁPIDO - FASE 3 (SECURITY DEFINER)

Se a FASE 3 falhar, execute este script no SQL Editor:

```sql
-- ========================================
-- ROLLBACK FASE 3: Restaurar view SECURITY DEFINER
-- ========================================

-- 1. Remover novas funções (se criadas)
DROP FUNCTION IF EXISTS public.get_users_for_current_user() CASCADE;

-- 2. Recriar view original (se foi removida)
-- (Este script deve ser atualizado com a view original quando for removida)

-- 3. Confirmar rollback
SELECT 'ROLLBACK FASE 3 CONCLUÍDO - FASES 1 e 2 mantidas' AS status;
```

---

## 🔄 ROLLBACK COMPLETO - VIA PITR

**Tempo estimado**: 30-60 minutos  
**Use quando**: Rollback rápido não resolver

### Passos:

1. **Acesse**: https://supabase.com/dashboard/project/iecczpuwbxwhysgwwngd/settings/addons

2. **Em "Point in Time Recovery"**:
   - Localize a data/hora do CHECKPOINT da FASE 0
   - Clique em "Restore to this point"

3. **Aguarde** a restauração (15-30 min)

4. **Valide** executando:
```sql
-- Verificar contagens
SELECT 
  'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 'groups', COUNT(*) FROM groups
UNION ALL
SELECT 'profiles', COUNT(*) FROM profiles;
-- Compare com snapshot_counts_YYYYMMDD.txt
```

5. **Restaure o código** via Lovable History:
   - Acesse "History"
   - Localize "CHECKPOINT: BACKUP COMPLETO CRIADO"
   - Clique em "Restore"

---

## 📊 VALIDAÇÃO PÓS-ROLLBACK

Após qualquer rollback, execute estas verificações:

```sql
-- ========================================
-- VERIFICAÇÃO 1: Políticas RLS ativas
-- ========================================
SELECT 
  tablename,
  policyname,
  cmd
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- ========================================
-- VERIFICAÇÃO 2: Contagens de registros
-- ========================================
SELECT 
  'users' AS table_name, COUNT(*) AS record_count FROM users
UNION ALL
SELECT 'paees', COUNT(*) FROM paees
UNION ALL
SELECT 'peis', COUNT(*) FROM peis;
-- Compare com snapshot original

-- ========================================
-- VERIFICAÇÃO 3: Teste de login
-- ========================================
-- Faça login manual com usuários de cada tipo:
-- - Admin Global
-- - Admin de Grupo
-- - Coordenador
-- - Professor
-- - Estudante
-- Todos devem conseguir acessar suas áreas

-- ========================================
-- VERIFICAÇÃO 4: Funções críticas
-- ========================================
SELECT proname 
FROM pg_proc 
WHERE pronamespace = 'public'::regnamespace
  AND proname IN (
    'is_system_admin',
    'is_administracao_geral_admin',
    'user_can_access_pei',
    'can_manage_user'
  )
ORDER BY proname;
-- Todas devem existir
```

---

## 🆘 CONTATO DE EMERGÊNCIA

Se o rollback falhar ou houver perda de dados:

1. **NÃO EXECUTE MAIS COMANDOS**
2. **Documente o erro** (screenshot + mensagem completa)
3. **Entre em contato** com o suporte Supabase: https://supabase.com/dashboard/support
4. **Informe** que precisa restaurar via backup manual
5. **Tenha em mãos**:
   - Project ID: iecczpuwbxwhysgwwngd
   - Data/hora do backup (FASE 0)
   - Arquivos CSV salvos

---

## ✅ CHECKLIST PÓS-ROLLBACK

Após rollback bem-sucedido:

- [ ] Contagens de registros conferem com snapshot
- [ ] Login funciona para todos os tipos de usuário
- [ ] Políticas RLS verificadas (via query acima)
- [ ] Funções críticas existem
- [ ] Interface do sistema carrega normalmente
- [ ] Testes básicos de CRUD funcionam

---

**⚠️ ATENÇÃO**: Se precisou fazer rollback, **PARE** e analise:
- O que causou a falha?
- O ambiente de staging foi testado adequadamente?
- Há logs de erro que podem ajudar?

**NÃO TENTE NOVAMENTE** sem entender e corrigir a causa raiz!
