# Padrões de Desenvolvimento do Projeto

Este documento define os padrões obrigatórios de desenvolvimento do sistema de gestão educacional.

---

## 🔑 1. Sistema de Permissões e Acesso

### Regra #1: Administração Geral tem Acesso TOTAL

**CRÍTICO**: Membros do grupo "Administração Geral" têm permissão para **TODAS** as ações no sistema, sem exceções.

#### Implementação Obrigatória

**❌ ERRADO** - Usar `useUserPermissions` diretamente:
```tsx
import { useUserPermissions } from '@/hooks/useUserPermissions';

const MyComponent = () => {
  const { hasPermission } = useUserPermissions();
  
  if (hasPermission('delete_user')) {
    // ❌ Isto NÃO dá acesso automático para Administração Geral
  }
};
```

**✅ CORRETO** - Usar `useUnifiedPermissions`:
```tsx
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

const MyComponent = () => {
  const { hasPermission, isAdministracaoGeral } = useUnifiedPermissions();
  
  if (hasPermission('delete_user')) {
    // ✅ Retorna TRUE para Administração Geral automaticamente
  }
};
```

#### Verificações de Acesso

```tsx
// ✅ Verificar permissão única
if (hasPermission('edit_course')) {
  // Permitido para quem tem a permissão OU Administração Geral
}

// ✅ Verificar múltiplas permissões (qualquer uma)
if (hasAnyPermission(['view_pei', 'edit_pei'])) {
  // Permitido se tiver qualquer uma OU Administração Geral
}

// ✅ Verificar diretamente se é Administração Geral
if (isAdministracaoGeral) {
  // Útil para lógica específica de admins
}
```

#### Checklist de Implementação

Ao criar novo componente com controle de acesso:

- [ ] Importar `useUnifiedPermissions` (não `useUserPermissions`)
- [ ] Usar `hasPermission()` ou `hasAnyPermission()` para verificações
- [ ] Testar com usuário da Administração Geral
- [ ] Testar com usuário sem permissão
- [ ] Verificar que RLS do banco também permite acesso

---

## 🚨 2. Diálogos de Confirmação para Ações Destrutivas

### Regra #2: TODA ação destrutiva DEVE ter confirmação

**Ações destrutivas incluem**:
- ✅ Excluir registro (DELETE)
- ✅ Desativar registro (UPDATE `active = false`)
- ✅ Reativar registro (UPDATE `active = true`)
- ✅ Remover vínculo entre entidades
- ✅ Limpar dados em massa
- ✅ Arquivar documentos
- ✅ Cancelar processos em andamento

### Implementação Obrigatória

Use **SEMPRE** o componente padrão `ConfirmActionDialog`:

```tsx
import { ConfirmActionDialog } from '@/components/ui/confirm-action-dialog';
import { useState } from 'react';

const MyComponent = () => {
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const handleDelete = async () => {
    setDeleting(true);
    try {
      // Lógica de exclusão
      await deleteRecord();
      toast.success('Registro excluído');
      setConfirmOpen(false);
    } catch (error) {
      toast.error('Erro ao excluir');
    } finally {
      setDeleting(false);
    }
  };

  return (
    <>
      <Button 
        variant="destructive" 
        onClick={() => setConfirmOpen(true)}
      >
        Excluir
      </Button>

      <ConfirmActionDialog
        open={confirmOpen}
        onOpenChange={setConfirmOpen}
        title="Confirmar Exclusão"
        description="Tem certeza que deseja excluir este registro? Esta ação não pode ser desfeita."
        actionLabel="Excluir"
        variant="destructive"
        onConfirm={handleDelete}
        loading={deleting}
      />
    </>
  );
};
```

### Com Justificativa Obrigatória

Para ações com **alto impacto** (ex: remover disciplina com PEA/RAI):

```tsx
const [reason, setReason] = useState('');

<ConfirmActionDialog
  open={confirmOpen}
  onOpenChange={setConfirmOpen}
  title="Remover Disciplina"
  description="Esta disciplina possui PEA e RAI vinculados. A remoção será registrada no histórico."
  requireReason
  reason={reason}
  onReasonChange={setReason}
  minReasonLength={20}
  reasonLabel="Motivo da Remoção"
  reasonPlaceholder="Descreva detalhadamente o motivo desta remoção..."
  actionLabel="Confirmar Remoção"
  variant="destructive"
  onConfirm={() => handleRemove(reason)}
  loading={removing}
/>
```

### Variantes de Ações

```tsx
// Exclusão (vermelho - destrutivo)
<ConfirmActionDialog
  variant="destructive"
  actionLabel="Excluir"
  title="Confirmar Exclusão"
/>

// Desativação (padrão)
<ConfirmActionDialog
  variant="default"
  actionLabel="Desativar"
  title="Confirmar Desativação"
/>

// Reativação (padrão)
<ConfirmActionDialog
  variant="default"
  actionLabel="Reativar"
  title="Confirmar Reativação"
/>
```

### Checklist de Implementação

Ao criar ação destrutiva:

- [ ] Usar `ConfirmActionDialog` componente
- [ ] Definir `title` descritivo
- [ ] Explicar consequências no `description`
- [ ] Escolher `variant` apropriado (`destructive` para exclusões)
- [ ] Implementar estado de `loading`
- [ ] Adicionar `requireReason` se ação tiver alto impacto
- [ ] Testar cancelamento (não executa ação)
- [ ] Testar confirmação (executa ação)
- [ ] Verificar feedback ao usuário (toast)

---

---

## 🔔 3. Sistema de Notificações

### Visão Geral

O sistema de notificações garante que todos os envolvidos sejam avisados sobre mudanças importantes nos documentos (PAEE, PEI, PEA, RAI).

### Notificações Automáticas Implementadas

#### 3.1. Criação de PAEE
**Quem recebe**:
- ✅ Membros dos perfis "Administradores" do grupo
- ✅ Membros do perfil "CLAI" do grupo

**Tipo**: `paee_created`  
**Quando**: Ao criar um novo PAEE  
**Implementação**: Trigger `notify_paee_created()`

#### 3.2. Resposta de Autorização
**Quem recebe**:
- ✅ Membros dos perfis "Administradores" do grupo
- ✅ Membros do perfil "CLAI" do grupo
- ✅ Coordenador do curso (via vínculo do estudante)

**Tipo**: `authorization_response_pending`  
**Quando**: Estudante/responsável responde autorização  
**Implementação**: Edge function `respond-authorization`

#### 3.3. Criação de PEI
**Quem recebe**:
- ✅ Membros dos perfis "Administradores" do grupo
- ✅ Membros do perfil "CLAI" do grupo
- ✅ Coordenador do curso
- ✅ Docentes de cada disciplina selecionada

**Tipo**: `pei_created`  
**Quando**: PEI é criado com disciplinas  
**Implementação**: Trigger `notify_pei_created()`

#### 3.4. Atualização de PEI
**Quem recebe**:
- ✅ Membros dos perfis "Administradores" do grupo
- ✅ Membros do perfil "CLAI" do grupo
- ✅ Coordenador do curso
- ✅ Docentes das disciplinas do PEI

**Tipo**: `pei_updated`  
**Quando**: Módulo de PEI é editado  
**Implementação**: Trigger `notify_pei_updated()`

### Frontend - Toasts Customizados

```tsx
// Em useNotifications.ts
if (newNotification.type === 'paee_created') {
  toast({
    title: '📋 ' + newNotification.title,
    description: newNotification.message,
  });
}
```

---

## 📋 4. Sistema de Histórico de Edições

### Visão Geral

Todas as edições de módulos (PAEE, PEI, PEA, RAI) são registradas na tabela `module_edit_history` para auditoria completa.

### Implementação Obrigatória

#### 4.1. Registro Automático nos Hooks

**PAEE** (`usePAEEModules.ts`):
```tsx
await supabase.from('module_edit_history').insert({
  module_type: 'paee',
  module_id: savedModule.id,
  editor_id: userRecord.id,
  fields_edited: {
    module_number: moduleNumber,
    completed,
    fields_count: changedFields.length,
    is_conclusion: completed
  }
});
```

**PEI** (`usePEIModules.ts`):
```tsx
await supabase.from('module_edit_history').insert({
  module_type: 'pei',
  module_id: data.id,
  editor_id: userRecord.id,
  fields_edited: {
    module_number: moduleNumber,
    completed,
    fields_count: changedFields.length,
    is_conclusion: completed
  }
});
```

**PEA** (`usePEAModule.ts`):
```tsx
await supabase.from('module_edit_history').insert({
  module_type: 'pea',
  module_id: data.id,
  editor_id: userRecord.id,
  fields_edited: {
    completed,
    fields_count: Object.keys(moduleData).length,
    is_conclusion: completed
  }
});
```

**RAI** (`useRAIModule.ts`):
```tsx
await supabase.from('module_edit_history').insert({
  module_type: 'rai',
  module_id: result.data.id,
  editor_id: userRecord.id,
  fields_edited: changedFields
});
```

#### 4.2. Componente de Visualização

Use `<ModuleEditHistory />` para exibir o histórico:

```tsx
import { ModuleEditHistory } from '@/components/peis/modules/ModuleEditHistory';

<ModuleEditHistory 
  moduleId="module-uuid-here" 
  moduleType="pei" // ou 'paee', 'pea', 'rai'
/>
```

**Features**:
- ✅ Lista todas as edições com data/hora
- ✅ Mostra quem editou (nome e email)
- ✅ Exibe campos modificados
- ✅ Indica conclusões de módulos
- ✅ Ordenação cronológica reversa (mais recente primeiro)

### Estrutura da Tabela

```sql
CREATE TABLE module_edit_history (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  module_type TEXT NOT NULL, -- 'paee', 'pei', 'pea', 'rai'
  module_id UUID NOT NULL,
  editor_id UUID REFERENCES users(id),
  edited_at TIMESTAMP DEFAULT now(),
  fields_edited JSONB -- { module_number, completed, fields_count, etc }
);
```

### Consultas Úteis

```sql
-- Ver histórico de um módulo específico
SELECT 
  meh.*,
  u.name as editor_name,
  u.email as editor_email
FROM module_edit_history meh
JOIN users u ON u.id = meh.editor_id
WHERE meh.module_id = 'uuid-aqui'
  AND meh.module_type = 'pei'
ORDER BY meh.edited_at DESC;
```

---

## 📋 5. Registro de Auditoria

---

## 🎨 4. Design System e Estilização

### Regra #4: Usar APENAS tokens semânticos do design system

**❌ PROIBIDO** - Cores diretas:
```tsx
<Button className="bg-red-500 text-white">  // ❌ ERRADO
<div className="text-black dark:text-white"> // ❌ ERRADO
```

**✅ OBRIGATÓRIO** - Tokens semânticos:
```tsx
<Button variant="destructive">              // ✅ CORRETO
<div className="text-foreground">           // ✅ CORRETO
<Card className="bg-card border-border">    // ✅ CORRETO
```

### Tokens Disponíveis

Defina novos tokens em `src/index.css`:

```css
:root {
  --background: 0 0% 100%;
  --foreground: 222.2 84% 4.9%;
  --primary: 221.2 83.2% 53.3%;
  --primary-foreground: 210 40% 98%;
  --destructive: 0 84.2% 60.2%;
  --destructive-foreground: 210 40% 98%;
  /* ... */
}
```

Use em Tailwind:
```tsx
<div className="bg-background text-foreground">
<Button className="bg-primary text-primary-foreground">
```

---

## 🧪 5. Testes e Validação

### Checklist de Testes Manuais

Antes de considerar uma feature completa:

**Permissões**:
- [ ] Testar com usuário da Administração Geral (deve ter acesso total)
- [ ] Testar com usuário sem permissão (deve ser bloqueado)
- [ ] Testar com usuário com permissão específica (deve funcionar)

**Ações Destrutivas**:
- [ ] Clicar em "Cancelar" não executa a ação
- [ ] Clicar em "Confirmar" executa a ação
- [ ] Mensagem de confirmação é clara
- [ ] Feedback visual (toast) após ação
- [ ] Loading state funciona corretamente

**Responsividade**:
- [ ] Desktop (1920x1080)
- [ ] Tablet (768x1024)
- [ ] Mobile (375x667)

**Estados**:
- [ ] Estado inicial (vazio)
- [ ] Estado de loading
- [ ] Estado com dados
- [ ] Estado de erro

---

## 📝 6. Documentação de Código

### Comentários Obrigatórios

```tsx
/**
 * Componente para gerenciamento de disciplinas de um curso.
 * 
 * Regras de negócio:
 * - Apenas coordenadores do curso e Administração Geral podem editar
 * - Remoção de disciplina com PEA/RAI requer justificativa
 * - Todas as alterações são registradas em audit_logs
 * 
 * Permissões necessárias:
 * - 'edit_course' OU ser da Administração Geral
 * 
 * @example
 * <DisciplineManager courseId="abc-123" />
 */
export const DisciplineManager = ({ courseId }: Props) => {
  // ...
};
```

### JSDoc para Funções Críticas

```tsx
/**
 * Remove uma disciplina de um PEI e registra no histórico.
 * 
 * @param peiId - ID do PEI
 * @param disciplineId - ID da disciplina a remover
 * @param reason - Justificativa da remoção (mínimo 20 caracteres)
 * @throws {Error} Se o usuário não tiver permissão
 * @throws {Error} Se a justificativa for inválida
 */
const removeDiscipline = async (
  peiId: string, 
  disciplineId: string, 
  reason: string
) => {
  // ...
};
```

---

## 🆕 6. Criação de Usuários - Método Correto

### Regra #5: NUNCA usar signUp para criar usuários por admin

**CRÍTICO**: Quando um administrador cria um usuário, deve-se usar a edge function `create-user`, que utiliza `supabaseAdmin.auth.admin.createUser()`. Isso garante criação atômica no `auth.users` E na tabela `users`.

#### ❌ INCORRETO - Nunca Fazer Isso

```typescript
// NÃO usar signUp para criar usuários por admin
const { data } = await supabase.auth.signUp({
  email: user.email,
  password: user.password
});

// Depois inserir na tabela users
await supabase.from('users').insert({ ... });
```

**Problema**: `signUp` é projetado para auto-registro de usuários. Quando usado por um admin para criar outro usuário, pode resultar em:
- ❌ Usuário criado em `users` mas NÃO em `auth.users` (usuário órfão)
- ❌ Impossibilidade de login
- ❌ Inconsistência de dados
- ❌ Necessidade de sincronização manual

#### ✅ CORRETO - Sempre Usar

```typescript
// Usar edge function com admin.createUser
const { data, error } = await supabase.functions.invoke('create-user', {
  body: { 
    name: 'João Silva',
    email: 'joao@example.com',
    type: 'Docente',
    identifier: '123456',
    birth_date: '1990-01-01',
    default_role: 'titular'
  }
});

if (data.success) {
  // Senha temporária retornada em data.temp_password
  console.log('Senha temporária:', data.temp_password);
}
```

**Por quê é correto:**
- ✅ Edge function usa `supabaseAdmin.auth.admin.createUser()`
- ✅ Cria atomicamente no Auth E na tabela users
- ✅ Gera senha temporária forte automaticamente
- ✅ Define `force_password_change = true`
- ✅ Registra em `audit_logs`
- ✅ Executa rollback automático em caso de erro

#### Fluxo de Criação Correto

```mermaid
sequenceDiagram
    participant Admin
    participant Frontend
    participant EdgeFunction
    participant AuthUsers
    participant UsersTable
    participant AuditLogs

    Admin->>Frontend: Criar usuário
    Frontend->>EdgeFunction: invoke('create-user')
    EdgeFunction->>EdgeFunction: Validar dados
    EdgeFunction->>EdgeFunction: Gerar senha forte
    EdgeFunction->>AuthUsers: admin.createUser()
    AuthUsers-->>EdgeFunction: Sucesso (user_id)
    EdgeFunction->>UsersTable: INSERT (user_id)
    UsersTable-->>EdgeFunction: Sucesso
    EdgeFunction->>AuditLogs: Registrar criação
    EdgeFunction-->>Frontend: { success, user_id, temp_password }
    Frontend-->>Admin: Exibir senha temporária
```

#### Hook useUsers Atualizado

```typescript
// Em src/hooks/useUsers.ts
const createUser = async (userData) => {
  const { data, error } = await supabase.functions.invoke('create-user', {
    body: {
      name: userData.name,
      email: userData.email,
      type: userData.type,
      identifier: userData.identifier,
      birth_date: userData.birth_date,
      responsible_id: userData.responsible_id,
      default_role: userData.default_role
    }
  });

  if (data.success) {
    toast({
      title: "Usuário criado com sucesso",
      description: `Senha temporária: ${data.temp_password}`
    });
  }
};
```

### Sincronização de Usuários Órfãos

Se você já tem usuários órfãos (existem em `users` mas não em `auth.users`), use o dashboard de auditoria:

**Acessar**: `/user-audit`

**Funcionalidades**:
- 📊 Visualizar estatísticas (total, sincronizados, órfãos)
- 🔄 Executar sincronização automática
- 🔐 Gerar senhas temporárias automaticamente
- 📝 Relatório detalhado de sincronização
- ⚠️ Identificar falhas

**Edge Function**: `sync-users-auth`
- Lista todos os usuários da tabela `users`
- Identifica quais não existem no `auth.users`
- Cria automaticamente com senha temporária
- Atualiza `force_password_change = true`
- Retorna relatório completo

### Sistema de Monitoramento

**Trigger Automático**: Após cada criação de usuário na tabela `users`, um trigger notifica administradores para verificar se a autenticação foi configurada corretamente.

```sql
-- Trigger: trigger_validate_user_in_auth
-- Função: validate_user_in_auth()
-- Ação: Cria notificação para administradores
```

### Checklist de Criação de Usuários

Ao implementar criação de usuários:

- [ ] Usar edge function `create-user` (não `signUp`)
- [ ] Exibir senha temporária ao criador
- [ ] Verificar que `force_password_change = true`
- [ ] Registrar em `audit_logs`
- [ ] Implementar rollback em caso de falha
- [ ] Validar unicidade de email e identifier
- [ ] Gerar senha forte (12+ caracteres, maiúsculas, minúsculas, números, símbolos)
- [ ] Testar login imediato após criação

---

## 🔍 7. Auditoria e Conformidade

### Como Auditar o Código

Execute o script de auditoria:

```bash
npx tsx scripts/audit-permissions.ts
```

**O que o script verifica**:
- ✅ Uso de `useUnifiedPermissions` ao invés de `useUserPermissions`
- ✅ Ações destrutivas têm `ConfirmActionDialog`
- ✅ Não há verificações de permissão hardcoded
- ✅ Tokens semânticos estão sendo usados

### Correção de Problemas

Ao encontrar violação dos padrões:

1. **Localizar o arquivo** reportado
2. **Aplicar o padrão correto** conforme este documento
3. **Testar** a alteração
4. **Rodar auditoria novamente** até zerar problemas

---

## 📚 8. Recursos e Links Úteis

- **Componentes UI**: `src/components/ui/`
- **Hooks de Permissão**: `src/hooks/useUnifiedPermissions.ts`
- **Tipos de Permissão**: `src/types/permissionGroups.ts`
- **Design System**: `src/index.css` e `tailwind.config.ts`

---

## ⚠️ Avisos Importantes

### ❌ Práticas PROIBIDAS

```tsx
// ❌ NUNCA fazer verificação hardcoded
if (userEmail === 'admin@example.com') {
  // Vulnerável a manipulação
}

// ❌ NUNCA verificar permissão no localStorage
if (localStorage.getItem('isAdmin') === 'true') {
  // Pode ser manipulado pelo usuário
}

// ❌ NUNCA usar cores diretas
<div className="bg-white text-black">

// ❌ NUNCA excluir sem confirmação
<Button onClick={deleteUser}>Excluir</Button>
```

### ✅ Práticas OBRIGATÓRIAS

```tsx
// ✅ SEMPRE usar hook unificado
const { hasPermission, isAdministracaoGeral } = useUnifiedPermissions();

// ✅ SEMPRE usar dialog de confirmação
<ConfirmActionDialog onConfirm={deleteUser} />

// ✅ SEMPRE usar tokens semânticos
<div className="bg-background text-foreground">

// ✅ SEMPRE registrar ações críticas
await logAuditEvent('user_deleted', userId);
```

---

## 🚀 Próximos Passos

1. **Leia este documento completamente**
2. **Execute o script de auditoria** para identificar problemas
3. **Corrija violações** encontradas
4. **Teste suas alterações** com diferentes níveis de permissão
5. **Mantenha este padrão** em todas as novas features

---

**Última atualização**: 2025-11-13  
**Versão**: 1.0.0  
**Mantido por**: Equipe de Desenvolvimento
