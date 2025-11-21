# 🔐 Guia de Permissões - Boas Práticas

## ✅ SEMPRE Usar

### Hook Unificado
```typescript
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

const { hasPermission, hasAnyPermission, isSystemAdmin, isAdministracaoGeral } = useUnifiedPermissions();
```

**Benefícios:**
- ⚡ **1 chamada** ao banco ao invés de 3-10
- 🔄 **Cache automático** de 15 minutos
- 🎯 **Consistência** em todo o app
- 🚀 **Performance** melhorada (15-21s → <1s)

### Componente de Acesso Baseado em Permissão
```typescript
import { RoleBasedAccess } from '@/components/auth/RoleBasedAccess';

<RoleBasedAccess requiredPermission="delete_user">
  <Button>Deletar</Button>
</RoleBasedAccess>
```

---

## ❌ NUNCA Fazer

### ❌ Chamadas RPC Diretas
```typescript
// ❌ MAU - Lento, sem cache, duplicado
const { data } = await supabase.rpc('is_system_admin');
const { data: isGeral } = await supabase.rpc('is_administracao_geral_admin');

// ✅ BOM - Rápido, com cache, unificado
const { isSystemAdmin, isAdministracaoGeral } = useUnifiedPermissions();
```

### ❌ Queries Diretas à Tabela de Permissões
```typescript
// ❌ MAU - Bypass de cache, lógica duplicada
const { data } = await supabase
  .from('permissions')
  .select('*')
  .eq('profile_id', profileId);

// ✅ BOM - Cache automático, lógica centralizada
const { permissions } = useUnifiedPermissions();
```

### ❌ Múltiplos Hooks de Permissão
```typescript
// ❌ MAU - 3 chamadas ao banco, lento
const { isAdmin } = useIsSystemAdmin();
const { isAdmin: isGeral } = useAdministracaoGeralAdmin();
const { permissions } = useUserPermissions();

// ✅ BOM - 1 chamada ao banco, rápido
const { isSystemAdmin, isAdministracaoGeral, permissions } = useUnifiedPermissions();
```

---

## 🎯 Padrões Recomendados

### Verificar Permissão Específica
```typescript
const { hasPermission } = useUnifiedPermissions();

if (hasPermission('delete_user')) {
  // Permitir ação
}
```

### Verificar Múltiplas Permissões (OR)
```typescript
const { hasAnyPermission } = useUnifiedPermissions();

if (hasAnyPermission(['edit_user', 'delete_user'])) {
  // Permitir se tiver pelo menos uma
}
```

### Ocultar UI Baseado em Permissão
```typescript
<RoleBasedAccess requiredPermission="add_course">
  <Button>Adicionar Curso</Button>
</RoleBasedAccess>
```

### Administração Geral tem Acesso Total
```typescript
// ✅ Membros da Administração Geral SEMPRE têm acesso
const { hasPermission } = useUnifiedPermissions();

// Retorna TRUE automaticamente se for Admin Geral
hasPermission('any_permission') 
```

---

## 📊 Flags Disponíveis

### `isSystemAdmin`
- Usuário é admin do **sistema** (super-admin)
- Acesso a funcionalidades técnicas (diagnóstico, sincronização, etc.)
- **Não é baseado em grupo**, é uma flag especial

### `isAdministracaoGeral`
- Usuário é membro do grupo **"Administração Geral"**
- Acesso total a todos os recursos do sistema
- Pode gerenciar grupos protegidos, perfis de sistema, etc.

### `hasPermission(permission)`
- Verifica se o usuário tem uma permissão específica
- Retorna `true` automaticamente se for Admin Geral
- Retorna `false` durante `loading`

### `hasAnyPermission([permissions])`
- Verifica se o usuário tem pelo menos uma das permissões
- Retorna `true` automaticamente se for Admin Geral
- Retorna `false` durante `loading`

---

## 🔄 Hooks Deprecated (Não Usar)

| Hook Antigo | Substituto | Status |
|------------|-----------|--------|
| `useIsSystemAdmin()` | `useUnifiedPermissions().isSystemAdmin` | ⚠️ Deprecated |
| `useAdministracaoGeralAdmin()` | `useUnifiedPermissions().isAdministracaoGeral` | ⚠️ Deprecated |
| `useUserPermissions()` | `useUnifiedPermissions()` | ⚠️ Deprecated |

Esses hooks ainda funcionam (são wrappers), mas serão removidos em versões futuras.

---

## 🏗️ Arquitetura do Sistema

```
┌─────────────────────────────────────┐
│   Componentes / Hooks / Páginas    │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│     useUnifiedPermissions()         │
│  (Interface pública unificada)      │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│   useConsolidatedPermissions()      │
│  (Cache + React Query + RPC)        │
└──────────────┬──────────────────────┘
               │
               ▼
┌─────────────────────────────────────┐
│  get_all_user_permissions_data()    │
│       (1 RPC consolidado)           │
└─────────────────────────────────────┘
```

**Ponto Central de Verdade:** `useConsolidatedPermissions`
- Faz **1 única chamada** ao banco
- Cache automático de **15 minutos**
- Retorna tudo de uma vez: permissões, flags, etc.

---

## ⚡ Comparação de Performance

### Antes (Hooks Antigos)
```typescript
// 3 hooks diferentes
const { isAdmin } = useIsSystemAdmin();              // ~5s
const { isAdmin: isGeral } = useAdministracaoGeralAdmin(); // ~5s  
const { permissions } = useUserPermissions();        // ~5s

// Total: ~15s + 3 queries ao banco
```

### Depois (Hook Unificado)
```typescript
// 1 hook único
const { isSystemAdmin, isAdministracaoGeral, permissions } = useUnifiedPermissions();

// Total: <1s + 1 query ao banco (com cache)
```

**Resultado:** 15x mais rápido! 🚀

---

## 🧪 Testes

### Testar Permissões Localmente
```typescript
// No console do navegador
localStorage.setItem('debug-permissions', 'true');

// Agora você verá logs detalhados de permissões
```

### Verificar Cache
```typescript
// Ver dados em cache
import { queryClient } from '@/lib/react-query';

queryClient.getQueryData(['consolidated-permissions']);
```

---

## 📝 Exemplos Práticos

### Exemplo 1: Botão Condicional
```typescript
const { hasPermission, loading } = useUnifiedPermissions();

{!loading && hasPermission('delete_user') && (
  <Button variant="destructive" onClick={handleDelete}>
    Deletar Usuário
  </Button>
)}
```

### Exemplo 2: Rota Protegida
```typescript
const { hasPermission } = useUnifiedPermissions();

if (!hasPermission('view_users')) {
  return <Navigate to="/dashboard" />;
}
```

### Exemplo 3: Menu Dinâmico
```typescript
const { hasPermission, isAdministracaoGeral } = useUnifiedPermissions();

const menuItems = [
  { label: 'Dashboard', visible: true },
  { label: 'Usuários', visible: hasPermission('view_user') },
  { label: 'Diagnóstico', visible: isAdministracaoGeral }
];
```

---

## 🛡️ Segurança

### ✅ Boas Práticas
- **Sempre** validar permissões no backend (RLS)
- Usar permissões de UI apenas para melhorar UX
- Nunca confiar apenas em verificações client-side
- Admin Geral tem acesso total (design, não bug)

### ❌ Anti-Padrões
- Não fazer chamadas RPC diretas em componentes
- Não duplicar lógica de permissão em vários lugares
- Não criar hooks de permissão customizados
- Não hardcodar verificações de admin

---

## 📚 Referências

- **Documentação RLS:** `GUIA_TESTES_RLS.md`
- **Mapeamento de Tipos:** `MAPEAMENTO_COMPLETO_DE_TIPOS_DE_USUARIO_E_PERMISSOES.md`
- **Tracking de Refatoração:** `REFATORACAO_TRACKING.md`
- **Padrões de Desenvolvimento:** `PADROES_DESENVOLVIMENTO.md`

---

## 🆘 Problemas Comuns

### "Loading fica preso em true"
- Verificar se há erro no RPC `get_all_user_permissions_data`
- Timeout automático após 5s (fallback)
- Ver logs do console

### "Permissões não atualizando"
- Cache de 15 minutos é intencional
- Forçar refresh: `queryClient.invalidateQueries(['consolidated-permissions'])`
- Ou fazer logout/login

### "Admin Geral sem acesso"
- Verificar se está no grupo "Administração Geral"
- Executar `SELECT * FROM user_profiles WHERE user_id = '...'`
- Ver seção "Diagnóstico de Permissões" no app

---

**Última atualização:** 2025-01-21
**Responsável:** Sistema de Permissões Unificado
