# 📋 REGRAS DE PERMISSÕES DO SISTEMA

**DOCUMENTO CRÍTICO**: Este arquivo define as regras fundamentais de permissão e isolamento de dados do sistema. **TODA** implementação DEVE respeitar estas regras.

---

## 🎯 HIERARQUIA DE PERMISSÕES

### 1. **ADMINISTRAÇÃO GERAL** (Nível Sistema Global)

```
ADMINISTRAÇÃO GERAL
├── Acesso TOTAL a TODOS os grupos
├── Vê e gerencia TODOS os usuários
├── Vê e gerencia TODOS os cursos
├── Vê e gerencia TODAS as disciplinas
├── Vê e gerencia TODOS os PEIs, PAEEs, PEAs, RAIs
├── Acessa TODOS os relatórios
└── Gerencia grupos e perfis de permissão
```

**Características:**
- Grupo protegido: `is_protected = true`
- Não pode ser deletado
- Acesso irrestrito a todo o sistema
- Função RLS: `is_system_admin(user_email)`

---

### 2. **GRUPOS** (Ex: João Pessoa, Campina Grande)

Cada grupo representa uma unidade administrativa isolada.

#### 2.1 **Administradores do Grupo**

```
ADMINISTRADOR DO GRUPO (Ex: Alysson em João Pessoa)
├── Acesso TOTAL apenas ao SEU grupo
├── Vê TODOS os usuários DO GRUPO
├── Vê TODOS os cursos DO GRUPO
├── Vê TODAS as disciplinas DO GRUPO
├── Vê TODOS os PEIs/PAEEs DO GRUPO
├── Gerencia usuários e vínculos DO GRUPO
└── ❌ NÃO vê dados de outros grupos
```

**Características:**
- Perfil específico por grupo
- Acesso total dentro do grupo
- Isolamento entre grupos
- Função RLS: `user_is_group_admin(user_id, group_id)`

#### 2.2 **CLAI** (Coordenação Local de Atendimento Inclusivo)

```
CLAI
├── Gerencia PEIs do grupo
├── Gerencia PAEEs do grupo
├── Gera relatórios do grupo
├── Vê usuários relacionados (estudantes PAEE)
└── Vê cursos e disciplinas relacionados aos PEIs
```

**Características:**
- Foco em inclusão e acessibilidade
- Acesso a dados de estudantes PAEE
- Restrições de grupo aplicadas

#### 2.3 **Coordenadores de Curso**

```
COORDENADOR DE CURSO
├── Vê APENAS os cursos que coordena
├── Vê disciplinas DOS SEUS cursos
├── Vê estudantes DOS SEUS cursos
├── Vê PEIs relacionados aos SEUS cursos
└── ❌ NÃO vê outros cursos do mesmo grupo
```

**Características:**
- Vinculado a cursos específicos via `coordenador_id`
- Acesso limitado aos cursos sob sua responsabilidade
- Pode haver múltiplos coordenadores no mesmo grupo

#### 2.4 **Professores/Docentes**

```
PROFESSOR
├── Vê APENAS as disciplinas que leciona
├── Gerencia PEAs das suas disciplinas
├── Gerencia RAIs das suas disciplinas
├── Vê estudantes matriculados nas suas disciplinas
└── ❌ NÃO vê outras disciplinas
```

**Características:**
- Vinculado via `user_disciplines`
- Menor nível de acesso
- Foco em suas disciplinas específicas

---

## 🔒 REGRAS DE ISOLAMENTO DE DADOS

### ✅ REGRAS OBRIGATÓRIAS

1. **Isolamento entre Grupos**
   - ❌ **NUNCA** permitir acesso cross-group (exceto Administração Geral)
   - ✅ **SEMPRE** verificar `group_id` em tabelas multi-grupo
   - ✅ Administradores de grupo veem APENAS dados do seu grupo

2. **Hierarquia de Acesso**
   - ✅ Administração Geral > Admin de Grupo > CLAI > Coordenador > Professor
   - ✅ Nível superior SEMPRE pode ver dados dos níveis inferiores do mesmo grupo
   - ❌ Níveis inferiores NUNCA veem dados de grupos diferentes

3. **Dados Pessoais (PII)**
   - ❌ **NUNCA** expor emails, CPFs, datas de nascimento sem verificação
   - ✅ **SEMPRE** usar RLS em tabelas com dados pessoais
   - ✅ Logs de acesso para dados sensíveis (ex: `paee_access_log`)

4. **Funções RLS**
   - ✅ **SEMPRE** usar `SECURITY DEFINER` para evitar recursão
   - ✅ **SEMPRE** usar `SET search_path = public` por segurança
   - ✅ Funções devem ser testadas contra privilege escalation

### ❌ ANTI-PADRÕES (NUNCA FAZER)

```sql
-- ❌ ERRADO: Expõe dados de todos os grupos
CREATE POLICY "view_all" ON disciplines
FOR SELECT USING (auth.uid() IS NOT NULL);

-- ❌ ERRADO: Usa auth.users (recursão)
CREATE POLICY "check_role" ON profiles
FOR SELECT USING (
  (SELECT type FROM auth.users WHERE id = auth.uid()) = 'admin'
);

-- ❌ ERRADO: Hardcoded group_id
CREATE POLICY "view_jp" ON courses
FOR SELECT USING (group_id = '123-456-789');
```

### ✅ PADRÕES CORRETOS

```sql
-- ✅ CORRETO: Respeita hierarquia completa
CREATE POLICY "view_disciplines" ON disciplines
FOR SELECT USING (
  is_system_admin(get_current_user_email()) OR
  user_is_group_admin(auth.uid(), group_id) OR
  is_clai_member(auth.uid(), group_id) OR
  is_course_coordinator_for_discipline(auth.uid(), id) OR
  is_teacher_of_discipline(auth.uid(), id)
);

-- ✅ CORRETO: Usa SECURITY DEFINER
CREATE OR REPLACE FUNCTION user_is_group_admin(
  _user_id uuid,
  _group_id uuid
)
RETURNS boolean
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM user_profiles up
    JOIN profiles p ON p.id = up.profile_id
    WHERE up.user_id = _user_id
      AND p.group_id = _group_id
      AND p.name = 'Administradores'
  );
$$;
```

---

## 🔧 FUNÇÕES RLS PRINCIPAIS

### 1. Verificação de Sistema

```sql
-- Verifica se é admin da Administração Geral
is_system_admin(user_email TEXT) → BOOLEAN

-- Obtém email do usuário atual
get_current_user_email() → TEXT

-- Obtém ID do usuário atual
get_current_user_id() → UUID
```

### 2. Verificação de Grupo

```sql
-- Verifica se é admin de um grupo específico
user_is_group_admin(user_id UUID, group_id UUID) → BOOLEAN

-- Verifica se pertence ao grupo (qualquer perfil)
user_belongs_to_group(user_id UUID, group_id UUID) → BOOLEAN

-- Retorna group_id do usuário (se tiver apenas um)
get_user_group_id(user_id UUID) → UUID
```

### 3. Verificação de Perfis/Roles

```sql
-- Verifica se tem um perfil específico
has_profile(user_id UUID, profile_name TEXT, group_id UUID) → BOOLEAN

-- Verifica se é CLAI
is_clai_member(user_id UUID, group_id UUID) → BOOLEAN

-- Verifica se é coordenador de curso
is_course_coordinator(user_id UUID, course_id UUID) → BOOLEAN
```

### 4. Verificação de Acesso a Recursos

```sql
-- Verifica acesso a PEI
can_view_pei(user_id UUID, pei_id UUID) → BOOLEAN

-- Verifica acesso a PAEE
user_can_view_paee(user_id UUID, paee_id UUID) → BOOLEAN

-- Verifica se pode ver disciplina
can_view_discipline(user_id UUID, discipline_id UUID) → BOOLEAN
```

### 5. Funções de Busca com Permissão

```sql
-- Busca disciplinas para coordenador
get_coordinator_disciplines(
  p_coordinator_id UUID,
  p_search TEXT,
  p_status TEXT,
  p_page INT,
  p_page_size INT,
  p_sort_by TEXT,
  p_sort_order TEXT
) → TABLE (...)

-- Busca deadline alerts respeitando hierarquia
get_user_deadline_alerts() → TABLE (...)
```

---

## ✅ CHECKLIST PRÉ-IMPLEMENTAÇÃO

Antes de implementar QUALQUER funcionalidade que envolva dados, verifique:

### 🔍 Verificação de Dados

- [ ] A query/mutation respeita o `group_id` quando aplicável?
- [ ] Estou usando funções RLS com `SECURITY DEFINER`?
- [ ] A Administração Geral tem acesso total?
- [ ] Admins de grupo veem APENAS dados do seu grupo?
- [ ] Coordenadores veem APENAS dados dos seus cursos?
- [ ] Professores veem APENAS dados das suas disciplinas?
- [ ] Não estou expondo dados pessoais sem permissão?
- [ ] Há logs de acesso para dados sensíveis?

### 🔐 Verificação de Segurança

- [ ] RLS está habilitado na tabela?
- [ ] Todas as políticas (SELECT, INSERT, UPDATE, DELETE) estão definidas?
- [ ] Não há recursão nas políticas RLS?
- [ ] Funções usam `SET search_path = public`?
- [ ] Não há hardcoded credentials ou group_ids?
- [ ] Testei com diferentes níveis de permissão?

### 📊 Verificação de UI

- [ ] Componentes verificam permissões antes de renderizar?
- [ ] Uso `useUnifiedPermissions()` ao invés de `useUserPermissions()`?
- [ ] Botões de ação verificam permissões adequadas?
- [ ] Filtros respeitam o escopo do usuário?
- [ ] Mensagens de erro são claras sobre falta de permissão?

---

## 📚 PERFIS DO SISTEMA

### Perfis Protegidos (NÃO PODEM SER DELETADOS)

1. **Administração Geral**
   - Grupo: Administração Geral (`is_protected = true`)
   - Perfil: Administradores (`is_system_profile = true`)
   - Função: Gestão global do sistema

2. **Perfis de Sistema** (`is_system_profile = true`)
   - Criados automaticamente durante setup
   - Essenciais para funcionamento do sistema

### Perfis por Grupo

Cada grupo deve ter:

1. **Administradores** - Gestão completa do grupo
2. **CLAI** - Coordenação de inclusão
3. **Coordenadores** - Gestão de cursos
4. **Professores** - Docentes
5. **Estudante** - Alunos (acesso limitado)

---

## 🗄️ TABELAS SENSÍVEIS (REQUEREM RLS RIGOROSO)

### Nível Crítico (Dados Pessoais)

- `users` - Nome, email, CPF, data de nascimento
- `paees` - Dados de estudantes PAEE (informações médicas/pedagógicas)
- `paee_authorization_history` - Autorizações de responsáveis
- `user_bonds` - Vínculos institucionais

### Nível Alto (Configuração de Segurança)

- `groups` - Estrutura organizacional
- `profiles` - Configuração de perfis
- `permissions` - Permissões detalhadas
- `user_profiles` - Atribuições de usuários a perfis
- `user_roles` - Roles de usuários

### Nível Médio (Dados Acadêmicos)

- `courses` - Cursos por grupo
- `disciplines` - Disciplinas por grupo
- `peis` - Planos educacionais
- `peas` - Planos de ensino adaptado
- `rais` - Relatórios de avaliação

---

## 🎨 HOOKS E COMPONENTES

### Hooks de Permissão

```typescript
// ✅ SEMPRE use este hook
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

const { hasPermission, isAdministracaoGeral } = useUnifiedPermissions();

// ❌ NÃO use diretamente
import { useUserPermissions } from '@/hooks/useUserPermissions';
```

**Motivo:** `useUnifiedPermissions` implementa a regra de que membros da Administração Geral têm acesso total automaticamente.

### Componentes de Controle de Acesso

```typescript
// Controle de renderização por permissão
<RoleBasedAccess 
  requiredPermission="delete_user"
  fallback={<p>Sem permissão</p>}
>
  <DeleteButton />
</RoleBasedAccess>

// Proteção de rotas
<ProtectedRoute>
  <AdminPanel />
</ProtectedRoute>
```

---

## 📖 EXEMPLOS PRÁTICOS

### Exemplo 1: Policy para Disciplinas

```sql
-- Disciplinas devem respeitar:
-- 1. Admins gerais veem tudo
-- 2. Admins de grupo veem disciplinas do grupo
-- 3. Coordenadores veem disciplinas dos seus cursos
-- 4. Professores veem disciplinas que lecionam

CREATE POLICY "view_disciplines_hierarchy" ON disciplines
FOR SELECT USING (
  -- Admin geral
  is_system_admin(get_current_user_email())
  OR
  -- Admin do grupo
  user_is_group_admin(auth.uid(), group_id)
  OR
  -- CLAI do grupo
  is_clai_member(auth.uid(), group_id)
  OR
  -- Coordenador de curso que contém a disciplina
  EXISTS (
    SELECT 1 FROM course_disciplines cd
    JOIN courses c ON c.id = cd.course_id
    WHERE cd.discipline_id = disciplines.id
      AND c.coordenador_id = auth.uid()
  )
  OR
  -- Professor da disciplina
  EXISTS (
    SELECT 1 FROM user_disciplines ud
    WHERE ud.discipline_id = disciplines.id
      AND ud.user_id = auth.uid()
      AND ud.active = true
  )
);
```

### Exemplo 2: Hook em Componente

```typescript
const DisciplinesList = () => {
  const { hasPermission, isAdministracaoGeral } = useUnifiedPermissions();
  
  // Verificar se pode adicionar disciplina
  const canAdd = hasPermission('add_course');
  
  // Verificar se pode editar
  const canEdit = hasPermission('edit_course');
  
  return (
    <div>
      {canAdd && <AddDisciplineButton />}
      
      {disciplines.map(d => (
        <DisciplineCard
          key={d.id}
          discipline={d}
          canEdit={canEdit}
        />
      ))}
    </div>
  );
};
```

### Exemplo 3: Consulta Respeitando Hierarquia

```typescript
// ✅ CORRETO: A RLS já filtra automaticamente
const { data: disciplines } = useQuery({
  queryKey: ['disciplines'],
  queryFn: async () => {
    const { data, error } = await supabase
      .from('disciplines')
      .select('*')
      .eq('active', true)
      .order('name');
    
    if (error) throw error;
    return data;
  }
});

// A política RLS garante que cada usuário vê apenas o que pode
// - Admin geral: todas
// - Admin de grupo: só do grupo
// - Coordenador: só dos cursos
// - Professor: só que leciona
```

---

## 🚨 CASOS DE USO CRÍTICOS

### 1. Criação de Novo Grupo

Ao criar um novo grupo, DEVE-SE:

1. Criar o grupo com `is_protected = false`
2. Criar perfis padrão (Administradores, CLAI, etc.)
3. Atribuir permissões aos perfis
4. Atribuir ao menos um usuário ao perfil Administradores
5. Criar vínculos necessários (`user_bonds`, `user_disciplines`)

### 2. Atribuição de Permissões

Ao atribuir permissões, VERIFICAR:

1. Usuário tem direito de atribuir essa permissão?
2. Perfil pertence ao grupo do usuário (se não for admin geral)?
3. Não está removendo última pessoa do perfil Administradores?
4. Perfil não é protegido (`is_system_profile`)?

### 3. Deleção de Recursos

Ao deletar, VERIFICAR:

1. Grupo não é protegido (`is_protected`)?
2. Perfil não é de sistema (`is_system_profile`)?
3. Não é último administrador do grupo?
4. Usuário tem permissão para deletar?
5. Não há dependências (CASCADE vs RESTRICT)?

---

## 🔄 FLUXO DE VERIFICAÇÃO DE PERMISSÃO

```
Requisição do Usuário
        ↓
    Auth Supabase
        ↓
   auth.uid() obtido
        ↓
┌──────────────────────┐
│   RLS Policy Check   │
├──────────────────────┤
│ 1. is_system_admin?  │ → SIM → ✅ PERMITIR TUDO
│        ↓ NÃO         │
│ 2. user_is_group_    │
│    admin(group_id)?  │ → SIM → ✅ PERMITIR no GRUPO
│        ↓ NÃO         │
│ 3. has_profile?      │
│    (CLAI, Coord,     │ → SIM → ✅ PERMITIR escopo específico
│     Professor)       │
│        ↓ NÃO         │
│ 4. Nega acesso       │ → ❌ BLOQUEAR
└──────────────────────┘
        ↓
   Resultado Final
```

---

## 📝 MANUTENÇÃO DESTE DOCUMENTO

### Quando Atualizar

- ✅ Ao adicionar nova função RLS
- ✅ Ao criar novo perfil de sistema
- ✅ Ao modificar hierarquia de permissões
- ✅ Ao descobrir novo caso de uso crítico
- ✅ Ao identificar anti-padrão

### Como Atualizar

1. Documentar mudança com exemplos
2. Atualizar checklist se necessário
3. Adicionar ao histórico de mudanças (abaixo)

---

## 📜 HISTÓRICO DE MUDANÇAS

| Data | Mudança | Autor |
|------|---------|-------|
| 2025-11-14 | Criação do documento | Sistema |
| | Definição de hierarquia completa | |
| | Documentação de funções RLS | |
| | Checklist de implementação | |

---

## ⚠️ AVISO FINAL

**Este documento é CRÍTICO para a segurança do sistema.**

- ❌ **NÃO ignore estas regras**
- ❌ **NÃO implemente atalhos de segurança**
- ❌ **NÃO exponha dados sem verificação**
- ✅ **SEMPRE consulte este documento antes de implementar**
- ✅ **SEMPRE teste com diferentes níveis de permissão**
- ✅ **SEMPRE use as funções RLS documentadas**

**Em caso de dúvida, prefira NEGAR o acesso ao invés de permitir.**

**Segurança > Conveniência**
