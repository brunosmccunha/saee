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

## 📋 3. Registro de Auditoria

### Regra #3: Ações críticas devem ser auditadas

**Ações que DEVEM gerar log de auditoria**:
- Exclusão de registros importantes (usuários, cursos, documentos)
- Alteração de status crítico (ativar/desativar)
- Remoção de vínculos com impacto (disciplinas de PEI)
- Alteração de permissões de usuário
- Reset de senhas

### Implementação

Use triggers do banco de dados para auditoria automática:

```sql
-- Exemplo: Log de remoção de disciplinas
CREATE OR REPLACE FUNCTION log_discipline_removal()
RETURNS TRIGGER AS $$
BEGIN
  INSERT INTO pei_discipline_removal_log (
    pei_id,
    discipline_id,
    removed_by,
    removal_reason,
    -- ... outros campos
  ) VALUES (
    OLD.pei_id,
    OLD.discipline_id,
    auth.uid(),
    -- ... outros valores
  );
  RETURN OLD;
END;
$$ LANGUAGE plpgsql;
```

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
