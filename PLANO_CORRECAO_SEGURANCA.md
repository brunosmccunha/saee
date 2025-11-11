# 📋 PLANO DETALHADO DE CORREÇÃO - ERROS CRÍTICOS DE SEGURANÇA

## 🎯 RESUMO EXECUTIVO

### Erros Identificados
1. **SECURITY DEFINER VIEW** - View com SECURITY DEFINER expondo dados
2. **DADOS PESSOAIS EXPOSTOS** - Tabela `users` com 94 usuários acessível publicamente
3. **CONFIGURAÇÕES DE SEGURANÇA EXPOSTAS** - Tabelas `groups`, `profiles`, `permissions`, `user_profiles` com acesso irrestrito (180 atribuições de permissão expostas)

### Impacto
- **CRÍTICO**: Violação de LGPD/GDPR
- **CRÍTICO**: Exposição de dados pessoais (nomes, emails, CPF/matrícula, datas de nascimento)
- **CRÍTICO**: Mapeamento completo do modelo de segurança permitindo escalada de privilégios

---

## 📊 ANÁLISE DE COMPONENTES AFETADOS

### 1. Componentes que acessam tabela `users` (85 ocorrências em 48 arquivos)

#### Hooks principais:
- `src/hooks/useUsers.ts` - **CRÍTICO** - Gerenciamento completo de usuários
- `src/hooks/useCurrentUserProfile.ts` - Perfil do usuário atual
- `src/hooks/useDashboardStats.ts` - Estatísticas do dashboard
- `src/hooks/useUserProfiles.ts` - Perfis de usuário
- `src/hooks/useStudentAuthorization.ts` - Autorizações de estudantes

#### Componentes críticos:
- `src/components/users/*` - **TODOS** os componentes de gerenciamento de usuários
- `src/components/courses/CoordinatorSelector.tsx` - Seleção de coordenadores
- `src/components/courses/DisciplineTeachersManager.tsx` - Gerenciamento de professores
- `src/components/peis/PAEEForm.tsx` - Formulário PAEE
- `src/context/AuthContext.tsx` - **CRÍTICO** - Contexto de autenticação
- `src/context/UserGroupContext.tsx` - Contexto de grupos

### 2. Componentes que acessam `groups` (10 ocorrências em 3 arquivos)

- `src/hooks/permissionGroups/useGroups.ts` - **CRÍTICO** - Gerenciamento de grupos
- `src/components/peis/PAEEForm.tsx` - Formulário PAEE
- `src/context/UserGroupContext.tsx` - Contexto de grupos

### 3. Componentes que acessam `profiles` (13 ocorrências em 5 arquivos)

- `src/hooks/permissionGroups/useProfiles.ts` - **CRÍTICO** - Gerenciamento de perfis
- `src/hooks/permissionGroups/userUtils/*` - Utilitários de usuários
- `src/components/courses/DisciplineTeachersManager.tsx` - Gerenciamento de professores

### 4. Componentes que acessam `permissions` e `user_profiles`

- `src/hooks/permissionGroups/usePermissions.ts` - Gerenciamento de permissões
- `src/hooks/permissionGroups/useProfileUsers.ts` - Usuários por perfil

---

## 🔐 SOLUÇÃO TÉCNICA

### FASE 1: Políticas RLS para tabela `users`

```sql
-- ============================================
-- MIGRAÇÃO: Correção RLS - Tabela USERS
-- ============================================

-- 1. Remover políticas antigas (CRÍTICO - fazem backup antes!)
DROP POLICY IF EXISTS "Usuários podem ver seus próprios dados" ON public.users;
DROP POLICY IF EXISTS "Permitir visualização pública de usuários" ON public.users;
DROP POLICY IF EXISTS "Anyone can view users" ON public.users;

-- 2. Criar políticas granulares baseadas em roles

-- 2.1. Usuário pode ver seus próprios dados
CREATE POLICY "users_view_own_data" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text LIMIT 1)
);

-- 2.2. Admins globais podem ver todos os usuários
CREATE POLICY "users_view_by_global_admins" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
);

-- 2.3. Admins de grupo podem ver usuários do seu grupo
CREATE POLICY "users_view_by_group_admins" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  EXISTS (
    SELECT 1 
    FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = users.id
      AND p.group_id = get_user_group_id((auth.jwt() ->> 'email')::text)
      AND is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
  )
);

-- 2.4. Coordenadores podem ver estudantes do curso
CREATE POLICY "users_view_students_by_coordinators" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  users.type = 'Estudante' 
  AND EXISTS (
    SELECT 1 
    FROM courses c
    JOIN peis pei ON pei.course_id = c.id
    JOIN paees pa ON pa.id = pei.paee_id
    WHERE pa.student_id = users.id
      AND c.coordenador_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
  )
);

-- 2.5. Professores podem ver estudantes que lecionam
CREATE POLICY "users_view_students_by_teachers" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  users.type = 'Estudante'
  AND EXISTS (
    SELECT 1
    FROM paees pa
    JOIN peis pei ON pei.paee_id = pa.id
    JOIN pei_disciplines pd ON pd.pei_id = pei.id
    JOIN user_disciplines ud ON ud.discipline_id = pd.discipline_id
    WHERE pa.student_id = users.id
      AND ud.user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
      AND ud.active = true
  )
);

-- 2.6. Responsáveis podem ver dados dos estudantes menores de idade que supervisionam
CREATE POLICY "users_view_minors_by_responsible" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  users.type = 'Estudante'
  AND users.responsible_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
  AND EXTRACT(year FROM age(users.birth_date::timestamp with time zone)) < 18
);

-- 2.7. Professores podem ver outros professores do mesmo curso
CREATE POLICY "users_view_teachers_same_course" 
ON public.users 
FOR SELECT 
TO authenticated
USING (
  users.type = 'Docente'
  AND EXISTS (
    SELECT 1
    FROM user_disciplines ud1
    JOIN course_disciplines cd1 ON cd1.discipline_id = ud1.discipline_id
    JOIN course_periods cp1 ON cp1.id = cd1.course_period_id
    JOIN course_disciplines cd2 ON cd2.course_period_id = cp1.id
    JOIN user_disciplines ud2 ON ud2.discipline_id = cd2.discipline_id
    WHERE ud1.user_id = users.id
      AND ud2.user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
      AND ud1.active = true
      AND ud2.active = true
  )
);

-- 3. Políticas de UPDATE (apenas próprios dados ou admins)
CREATE POLICY "users_update_own_data" 
ON public.users 
FOR UPDATE 
TO authenticated
USING (
  id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
)
WITH CHECK (
  id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
);

CREATE POLICY "users_update_by_admins" 
ON public.users 
FOR UPDATE 
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR (
    EXISTS (
      SELECT 1 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = users.id
        AND is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
    )
  )
)
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR (
    EXISTS (
      SELECT 1 
      FROM user_profiles up
      JOIN profiles p ON p.id = up.profile_id
      WHERE up.user_id = users.id
        AND is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
    )
  )
);

-- 4. Políticas de INSERT (apenas admins)
CREATE POLICY "users_insert_by_admins" 
ON public.users 
FOR INSERT 
TO authenticated
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR is_group_admin((auth.jwt() ->> 'email')::text, get_user_group_id((auth.jwt() ->> 'email')::text))
);

-- 5. Políticas de DELETE (apenas admins com função can_manage_user)
CREATE POLICY "users_delete_by_authorized_admins" 
ON public.users 
FOR DELETE 
TO authenticated
USING (
  can_manage_user(id)
);
```

### FASE 2: Políticas RLS para `groups`, `profiles`, `permissions`, `user_profiles`

```sql
-- ============================================
-- MIGRAÇÃO: Correção RLS - Configurações de Segurança
-- ============================================

-- ========== TABELA: groups ==========
-- 1. Remover políticas permissivas
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.groups;
DROP POLICY IF EXISTS "Grupos são visíveis para todos" ON public.groups;
DROP POLICY IF EXISTS "Qualquer um pode atualizar grupos" ON public.groups;
DROP POLICY IF EXISTS "Qualquer um pode deletar grupos" ON public.groups;
DROP POLICY IF EXISTS "Qualquer um pode inserir grupos" ON public.groups;

-- 2. Criar políticas restritivas

-- 2.1. SELECT: Usuário vê apenas seu próprio grupo (exceto admins globais)
CREATE POLICY "groups_select_own_or_global_admin"
ON public.groups
FOR SELECT
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR id = get_user_group_id((auth.jwt() ->> 'email')::text)
);

-- 2.2. INSERT: Apenas admins globais
CREATE POLICY "groups_insert_global_admins_only"
ON public.groups
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')::text)
);

-- 2.3. UPDATE: Admins globais ou admin do grupo
CREATE POLICY "groups_update_authorized_admins"
ON public.groups
FOR UPDATE
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR is_group_admin((auth.jwt() ->> 'email')::text, id)
)
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR is_group_admin((auth.jwt() ->> 'email')::text, id)
);

-- 2.4. DELETE: Apenas admins globais, com proteção de grupo protegido
CREATE POLICY "groups_delete_global_admins_only"
ON public.groups
FOR DELETE
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  AND NOT is_protected
);

-- ========== TABELA: profiles ==========
-- 1. Remover políticas permissivas
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.profiles;
DROP POLICY IF EXISTS "Perfis são visíveis para todos" ON public.profiles;
DROP POLICY IF EXISTS "Qualquer um pode atualizar perfis" ON public.profiles;
DROP POLICY IF EXISTS "Qualquer um pode deletar perfis" ON public.profiles;
DROP POLICY IF EXISTS "Qualquer um pode inserir perfis" ON public.profiles;

-- 2. Criar políticas restritivas

-- 2.1. SELECT: Ver perfis do próprio grupo ou admin global
CREATE POLICY "profiles_select_own_group_or_admin"
ON public.profiles
FOR SELECT
TO authenticated
USING (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR group_id = get_user_group_id((auth.jwt() ->> 'email')::text)
);

-- 2.2. INSERT: Admins globais ou admin do grupo
CREATE POLICY "profiles_insert_group_admins"
ON public.profiles
FOR INSERT
TO authenticated
WITH CHECK (
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR is_group_admin((auth.jwt() ->> 'email')::text, group_id)
);

-- 2.3. UPDATE: Admins globais ou admin do grupo (exceto perfis de sistema)
CREATE POLICY "profiles_update_group_admins"
ON public.profiles
FOR UPDATE
TO authenticated
USING (
  NOT is_system_profile
  AND (
    is_system_admin((auth.jwt() ->> 'email')::text)
    OR is_group_admin((auth.jwt() ->> 'email')::text, group_id)
  )
)
WITH CHECK (
  NOT is_system_profile
  AND (
    is_system_admin((auth.jwt() ->> 'email')::text)
    OR is_group_admin((auth.jwt() ->> 'email')::text, group_id)
  )
);

-- 2.4. DELETE: Admins globais ou admin do grupo (exceto perfis de sistema)
CREATE POLICY "profiles_delete_group_admins"
ON public.profiles
FOR DELETE
TO authenticated
USING (
  NOT is_system_profile
  AND (
    is_system_admin((auth.jwt() ->> 'email')::text)
    OR is_group_admin((auth.jwt() ->> 'email')::text, group_id)
  )
);

-- ========== TABELA: permissions ==========
-- 1. Remover políticas permissivas
DROP POLICY IF EXISTS "Allow all authenticated users" ON public.permissions;
DROP POLICY IF EXISTS "Permissões são visíveis para todos" ON public.permissions;
DROP POLICY IF EXISTS "Qualquer um pode atualizar permissões" ON public.permissions;
DROP POLICY IF EXISTS "Qualquer um pode deletar permissões" ON public.permissions;
DROP POLICY IF EXISTS "Qualquer um pode inserir permissões" ON public.permissions;

-- 2. Criar políticas restritivas

-- 2.1. SELECT: Ver permissões do próprio grupo
CREATE POLICY "permissions_select_own_group"
ON public.permissions
FOR SELECT
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR p.group_id = get_user_group_id((auth.jwt() ->> 'email')::text)
      )
  )
);

-- 2.2. INSERT: Apenas admins do grupo
CREATE POLICY "permissions_insert_group_admins"
ON public.permissions
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
);

-- 2.3. UPDATE: Apenas admins do grupo
CREATE POLICY "permissions_update_group_admins"
ON public.permissions
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
);

-- 2.4. DELETE: Apenas admins do grupo
CREATE POLICY "permissions_delete_group_admins"
ON public.permissions
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = permissions.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
);

-- ========== TABELA: user_profiles ==========
-- 1. Remover políticas antigas (se existirem)
DROP POLICY IF EXISTS "Allow all for user_profiles" ON public.user_profiles;

-- 2. Criar políticas restritivas

-- 2.1. SELECT: Ver atribuições do próprio grupo
CREATE POLICY "user_profiles_select_own_group"
ON public.user_profiles
FOR SELECT
TO authenticated
USING (
  -- Admin global vê tudo
  is_system_admin((auth.jwt() ->> 'email')::text)
  OR
  -- Usuário vê suas próprias atribuições
  user_id = (SELECT id FROM users WHERE email = (auth.jwt() ->> 'email')::text)
  OR
  -- Admin do grupo vê atribuições do grupo
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
  )
);

-- 2.2. INSERT: Apenas admins do grupo
CREATE POLICY "user_profiles_insert_group_admins"
ON public.user_profiles
FOR INSERT
TO authenticated
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
);

-- 2.3. UPDATE: Apenas admins do grupo
CREATE POLICY "user_profiles_update_group_admins"
ON public.user_profiles
FOR UPDATE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
)
WITH CHECK (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
);

-- 2.4. DELETE: Apenas admins do grupo
CREATE POLICY "user_profiles_delete_group_admins"
ON public.user_profiles
FOR DELETE
TO authenticated
USING (
  EXISTS (
    SELECT 1 FROM profiles p
    WHERE p.id = user_profiles.profile_id
      AND (
        is_system_admin((auth.jwt() ->> 'email')::text)
        OR is_group_admin((auth.jwt() ->> 'email')::text, p.group_id)
      )
  )
);
```

### FASE 3: Corrigir SECURITY DEFINER VIEW

```sql
-- ============================================
-- MIGRAÇÃO: Remover/Substituir SECURITY DEFINER VIEWS
-- ============================================

-- Identificar views com SECURITY DEFINER:
SELECT 
  schemaname,
  viewname,
  viewowner
FROM pg_views
WHERE schemaname = 'public'
  AND viewowner = 'postgres'
  AND definition ILIKE '%security definer%';

-- Estratégia:
-- 1. Substituir views SECURITY DEFINER por funções SECURITY DEFINER específicas
-- 2. Ou remover SECURITY DEFINER e usar RLS apropriado
-- 3. Documentar cada view substituída

-- Exemplo de substituição:
-- ANTES (VIEW com SECURITY DEFINER - INSEGURO):
-- CREATE VIEW some_view WITH (security_definer=true) AS ...

-- DEPOIS (Função SECURITY DEFINER - SEGURO):
CREATE OR REPLACE FUNCTION get_secure_data(p_user_id uuid)
RETURNS TABLE(...) 
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT ...
  FROM ...
  WHERE user_id = p_user_id;
$$;

-- Nota: Executar este script após identificar TODAS as views SECURITY DEFINER
```

---

## 🔄 ESTRATÉGIA DE MIGRAÇÃO

### FASE 1: PREPARAÇÃO (1-2 dias)
1. ✅ Fazer backup completo do banco de dados
2. ✅ Criar ambiente de staging idêntico ao produção
3. ✅ Documentar todas as queries atuais que dependem de acesso público
4. ✅ Criar testes automatizados para validar funcionalidades críticas

### FASE 2: IMPLEMENTAÇÃO EM STAGING (3-5 dias)
1. Aplicar políticas RLS em staging
2. Executar suite de testes
3. Identificar queries quebradas
4. Ajustar código do frontend conforme necessário
5. Validar com usuários de teste (admin, coordenador, professor, estudante)

### FASE 3: CORREÇÃO DE CÓDIGO (5-7 dias)

#### Componentes que precisarão ajuste:

**1. `src/hooks/useUsers.ts`**
- **Problema**: Busca todos os usuários sem filtro
- **Solução**: Adicionar filtros baseados no perfil do usuário atual
```typescript
// ANTES
const { data, error } = await supabase
  .from('users')
  .select('*');

// DEPOIS
const { data, error } = await supabase
  .from('users')
  .select('*')
  // RLS já filtra automaticamente baseado nas políticas
  // Mas podemos adicionar filtros adicionais se necessário
  .order('name');
```

**2. `src/components/courses/CoordinatorSelector.tsx`**
- **Problema**: Busca todos os docentes
- **Solução**: RLS já limitará a coordenadores visíveis
```typescript
// Código permanece igual - RLS faz a filtragem
const { data } = await supabase
  .from('users')
  .eq('type', 'Docente');
```

**3. `src/context/UserGroupContext.tsx`**
- **Problema**: Busca grupo do usuário diretamente
- **Solução**: Usar função `get_user_group_id` já existente (já está correto)

**4. `src/hooks/permissionGroups/useGroups.ts`**
- **CRÍTICO**: Atualmente filtra manualmente por grupo
- **Solução**: Remover filtro manual, confiar no RLS
```typescript
// ANTES
let query = supabase
  .from('groups')
  .select('id, name, is_protected, created_at, updated_at');

if (!isGlobalAdmin && userGroupId) {
  query = query.eq('id', userGroupId);
}

// DEPOIS (RLS faz a filtragem automaticamente)
const query = supabase
  .from('groups')
  .select('id, name, is_protected, created_at, updated_at');
```

**5. Componentes de busca de usuários**
- Todos os seletores de usuário (`MinorStudentSelector`, `ResponsibleSelector`, etc.)
- **Solução**: Manter código atual, RLS filtra automaticamente

### FASE 4: TESTES INTENSIVOS (3-4 dias)
1. Testes unitários de cada política RLS
2. Testes de integração end-to-end
3. Testes de performance (índices podem ser necessários)
4. Testes de segurança (tentar acessos não autorizados)

### FASE 5: DEPLOY GRADUAL (2-3 dias)
1. Deploy em horário de baixo uso
2. Monitoramento intensivo de erros
3. Rollback preparado
4. Comunicação com usuários sobre possíveis lentidões temporárias

---

## ⚠️ RISCOS E MITIGAÇÕES

### RISCO 1: Queries lentas
- **Causa**: RLS adiciona joins nas queries
- **Mitigação**: Criar índices específicos
```sql
CREATE INDEX idx_user_profiles_user_id ON user_profiles(user_id);
CREATE INDEX idx_user_profiles_profile_id ON user_profiles(profile_id);
CREATE INDEX idx_profiles_group_id ON profiles(group_id);
CREATE INDEX idx_users_email ON users(email);
CREATE INDEX idx_users_type ON users(type);
```

### RISCO 2: Componentes quebrados
- **Causa**: Código que assumia acesso total
- **Mitigação**: 
  - Testes em staging antes de produção
  - Feature flags para rollback rápido
  - Logs detalhados de erros RLS

### RISCO 3: Usuários não vendo dados esperados
- **Causa**: Políticas RLS muito restritivas
- **Mitigação**:
  - Documentação clara de quem vê o quê
  - Política de suporte para primeiros dias
  - Ajuste fino baseado em feedback

---

## 📈 IMPACTO ESPERADO

### ✅ IMPACTOS POSITIVOS
1. **Conformidade LGPD/GDPR**: Sistema passa a respeitar privacidade
2. **Segurança**: Escalada de privilégios impossível
3. **Auditoria**: Logs claros de quem acessa o quê
4. **Confiança**: Usuários confiam que seus dados estão protegidos

### ⚠️ IMPACTOS FUNCIONAIS
1. **Admins Globais**: Sem mudanças, veem tudo
2. **Admins de Grupo**: Veem apenas seu grupo
3. **Coordenadores**: Veem apenas estudantes do curso
4. **Professores**: Veem apenas estudantes que lecionam
5. **Estudantes**: Veem apenas próprios dados
6. **Responsáveis**: Veem apenas menores supervisionados

### 🔧 AJUSTES NECESSÁRIOS NO FRONTEND
- **Mínimos**: Código já usa funções de segurança (`is_system_admin`, `get_user_group_id`)
- **Principais**: Remover filtros manuais que duplicam RLS
- **Novos**: Adicionar mensagens explicando limitações de visualização

---

## 📅 CRONOGRAMA SUGERIDO

| Fase | Duração | Atividades | Responsável |
|------|---------|------------|-------------|
| Preparação | 1-2 dias | Backup, staging, testes | DevOps/DBA |
| Implementação Staging | 3-5 dias | Aplicar RLS, testes iniciais | DBA |
| Correção Código | 5-7 dias | Ajustar frontend, remover filtros manuais | Dev Frontend |
| Testes Intensivos | 3-4 dias | Testes E2E, segurança, performance | QA/Security |
| Deploy Gradual | 2-3 dias | Deploy, monitoramento, ajustes | DevOps |
| **TOTAL** | **14-21 dias** | | |

---

## ✅ CHECKLIST DE VALIDAÇÃO PÓS-DEPLOY

- [ ] Admin global consegue ver todos os usuários
- [ ] Admin de grupo vê apenas usuários do seu grupo
- [ ] Coordenador vê apenas estudantes do curso
- [ ] Professor vê apenas estudantes que leciona
- [ ] Estudante vê apenas próprios dados
- [ ] Responsável vê apenas menores supervisionados
- [ ] Nenhum erro de RLS nos logs
- [ ] Performance aceitável (queries < 500ms)
- [ ] Scan de segurança sem erros críticos
- [ ] Usuários confirmam ver dados corretos

---

## 🆘 PLANO DE ROLLBACK

```sql
-- Em caso de problemas críticos:

-- 1. ROLLBACK IMEDIATO (restaurar políticas antigas)
-- ATENÇÃO: Use apenas em emergência!

-- Tabela users - voltar acesso público (TEMPORÁRIO!)
DROP POLICY IF EXISTS "users_view_own_data" ON public.users;
DROP POLICY IF EXISTS "users_view_by_global_admins" ON public.users;
DROP POLICY IF EXISTS "users_view_by_group_admins" ON public.users;
-- ... (drop todas as novas políticas)

CREATE POLICY "temp_public_access_users" 
ON public.users 
FOR ALL 
TO authenticated
USING (true)
WITH CHECK (true);

-- Repetir para groups, profiles, permissions, user_profiles

-- 2. Restaurar backup completo se necessário
-- pg_restore -d database_name backup_file.sql

-- 3. Comunicar incidente à equipe
-- 4. Investigar causa raiz
-- 5. Planejar nova tentativa
```

---

## 📚 DOCUMENTAÇÃO ADICIONAL NECESSÁRIA

1. **Manual do Usuário**: Explicar novo modelo de visibilidade
2. **Guia do Desenvolvedor**: Como criar queries respeitando RLS
3. **Troubleshooting**: Erros comuns de RLS e soluções
4. **Políticas de Segurança**: Documentar todas as políticas RLS

---

## 💡 RECOMENDAÇÕES FINAIS

1. **NÃO PULAR ETAPAS**: Testar exaustivamente em staging
2. **COMUNICAÇÃO**: Avisar usuários sobre mudanças
3. **MONITORAMENTO**: Configurar alertas de erros RLS
4. **PERFORMANCE**: Criar índices ANTES do deploy
5. **BACKUP**: Garantir backup recente antes de começar

---

**Documento criado em**: 2025-11-11  
**Última atualização**: 2025-11-11  
**Versão**: 1.0  
**Status**: Aguardando aprovação para implementação
