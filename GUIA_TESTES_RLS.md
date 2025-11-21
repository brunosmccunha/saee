# 📋 Guia de Testes - Correção RLS

## ✅ Migração Aplicada

A migração corrigiu:
1. **Função `is_administracao_geral_admin`**: Agora usa apenas `auth.users` + `user_roles_cache` (sem recursão em `public.users`)
2. **Políticas de `users`**: Simplificadas para 3 principais (autenticação obrigatória, admin geral vê tudo, usuário vê a si mesmo)
3. **Overrides em tabelas relacionadas**: Garantidos para `groups`, `profiles`, `courses`, `disciplines`, `demands`, etc.

---

## 🔍 FASE 0: Diagnóstico Inicial

### 0.1. Verificar user_roles_cache do Bruno

No SQL Editor do Supabase, execute (substitua o email):

```sql
SELECT 
  au.id,
  au.email,
  c.is_system_admin,
  c.roles,
  c.updated_at
FROM auth.users au
LEFT JOIN user_roles_cache c ON c.user_id = au.id
WHERE au.email = 'bruno@example.com';  -- ⚠️ SUBSTITUIR EMAIL REAL
```

**O que verificar:**
- ✅ `is_system_admin` deve ser `true` para Bruno ser Admin Geral
- ❌ Se for `false` ou `null`, execute:

```sql
UPDATE user_roles_cache
SET is_system_admin = true,
    updated_at = now()
WHERE user_id = (SELECT id FROM auth.users WHERE email = 'bruno@example.com');
```

### 0.2. Testar função is_administracao_geral_admin

```sql
SELECT public.is_administracao_geral_admin('bruno@example.com') as is_admin_geral;
```

**Resultado esperado:** `true`

### 0.3. Ver políticas finais de users

```sql
SELECT policyname, permissive, cmd
FROM pg_policies
WHERE schemaname = 'public' AND tablename = 'users'
ORDER BY policyname;
```

**Políticas esperadas:**
- `admins_geral_delete_users` (PERMISSIVE, DELETE)
- `admins_geral_insert_users` (PERMISSIVE, INSERT)
- `admins_geral_update_users` (PERMISSIVE, UPDATE)
- `admins_geral_view_all_users` (PERMISSIVE, SELECT)
- `require_authentication` (RESTRICTIVE, ALL)
- `users_view_own_data` (PERMISSIVE, SELECT)

---

## 🧪 FASE 4: Roteiro de Testes

### 4.1. Testes com Bruno (Admin Geral)

**Login:** Entre como Bruno

**Rotas para testar (nesta ordem):**

| Rota | O que verificar | ✅ Sucesso |
|------|----------------|-----------|
| `/dashboard` | Cards carregam sem erro 500 | □ |
| `/usuarios` | Lista completa de usuários aparece | □ |
| `/grupos-permissao` | Grupos, perfis e usuários visíveis | □ |
| `/cursos` | Lista de cursos sem erro de permissão | □ |
| `/disciplinas` | Lista de disciplinas sem erro | □ |
| `/demandas` | Lista carrega + criação funciona | □ |

**Console do navegador (F12):**
- ❌ NÃO deve aparecer: `permission denied for table users`
- ❌ NÃO deve aparecer: erros 500 HTTP
- ✅ Pode aparecer: avisos normais de React/Vite

**Logs do Supabase:**
- Acesse: Supabase Dashboard → Database → Logs
- Filtre por erros no período do teste
- ❌ NÃO deve ter novos `permission denied for table users`

### 4.2. Testes com outros perfis

**Perfis para testar (1 usuário de cada):**

#### A. Coordenador de Curso
- Login: [nome/email do coordenador]
- Rotas: `/cursos`, `/disciplinas`, `/paees` (estudantes do curso dele)
- Verificar: **Vê apenas dados do seu curso** (não perdeu acesso, não ganhou acesso indevido)

#### B. Docente
- Login: [nome/email do docente]
- Rotas: `/disciplinas` (suas turmas), `/paees` (estudantes das suas disciplinas)
- Verificar: **Vê apenas suas disciplinas e estudantes** (sem perda de acesso)

#### C. Responsável (Guardião)
- Login: [nome/email do responsável]
- Rotas: `/paees`, `/peis`, `/rais` (dos filhos menores dele)
- Verificar: **Vê apenas dados dos filhos** (privacidade mantida)

#### D. Usuário comum (se aplicável)
- Login: [nome/email]
- Rotas: telas que ele usa normalmente
- Verificar: **Funcionalidade inalterada**

---

## 🐛 Se algo não funcionar

### Problema: Bruno ainda vê "permission denied for table users"

**Verificar:**
1. `is_system_admin` do Bruno está `true`? (query 0.1)
2. Função retorna `true`? (query 0.2)
3. Navegador fez hard refresh (Ctrl+Shift+R)?
4. Session do Supabase ainda válida? (logout + login)

**Anotar:**
- Qual rota causou o erro
- Horário exato (para localizar nos logs)
- Copiar erro completo do console

### Problema: Outros perfis perderam acesso

**Anotar:**
- Qual perfil (coordenador/docente/responsável)
- O que ele **deveria** ver mas não está vendo
- Erro no console (se houver)

**Próximos passos:**
- Pode ser necessário recriar políticas granulares específicas
- Mas agora com funções `SECURITY DEFINER` corretas

---

## 📊 Checklist Final

Antes de considerar concluído:

- [ ] Bruno acessa todas as 6 rotas sem erro
- [ ] Pelo menos 1 coordenador testado (sem perda de acesso)
- [ ] Pelo menos 1 docente testado (sem perda de acesso)
- [ ] Pelo menos 1 responsável testado (sem perda de acesso)
- [ ] Logs do Supabase sem novos erros de permissão
- [ ] Nenhum erro 500 no console do navegador

---

## 🎯 Próximos Passos (Opcional - FASE 5)

Se quiser facilitar diagnósticos futuros, criar uma página `/diagnostico-permissoes` (apenas para admins) que mostre:

1. **Dados do usuário logado:**
   - Email, nome, tipo
   - Grupos e perfis

2. **Resultado de `get_all_user_permissions_data`:**
   - `is_system_admin`
   - `is_administracao_geral`
   - Lista de permissões

3. **Testes de permissões específicas:**
   - `hasPermission('view_user')`
   - `hasPermission('menu_courses')`
   - etc.

Isso ajuda a identificar rapidamente se um problema é de RLS (backend) ou de lógica de permissões (frontend).
