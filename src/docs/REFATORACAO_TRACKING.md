# Índice de Componentes Refatorados

Este arquivo rastreia quais componentes já foram refatorados para seguir os novos padrões.

## ✅ Componentes Totalmente Refatorados

### Dialogs de Confirmação
- [x] `RemoveUserFromProfileDialog.tsx` - Usa `ConfirmActionDialog`
- [x] `DeletePeriodDialog.tsx` - Usa `ConfirmActionDialog`
- [x] `DeletePAEEDialog.tsx` - Usa `ConfirmActionDialog`

### Sistema de Permissões Unificado ⭐
- [x] `useIsSystemAdmin.ts` → **Deprecated** (wrapper de `useUnifiedPermissions`)
- [x] `useAdministracaoGeralAdmin.ts` → **Deprecated** (wrapper de `useUnifiedPermissions`)
- [x] `useIsDocente.ts` → Refatorado para usar `useUnifiedPermissions`
- [x] `OrphanUsersAlert.tsx` → Usa `useUnifiedPermissions`
- [x] `useGroups.ts` → Usa `useUnifiedPermissions` internamente
- [x] `useProfiles.ts` → Usa `useUnifiedPermissions` internamente
- [x] `UsersHeader.tsx` → Usa `useUnifiedPermissions`
- [x] `Sidebar.tsx` → Usa `useUnifiedPermissions`
- [x] `ProfilesTab.tsx` → Usa `useUnifiedPermissions`

## ⚠️ Componentes Pendentes de Refatoração

### Dialogs Antigos (substituir por ConfirmActionDialog)
- [ ] `DeleteCourseDialog.tsx`
- [ ] `DeleteDisciplineDialog.tsx` (courses)
- [ ] `DeleteDisciplineDialog.tsx` (disciplines)
- [ ] `DeleteTeacherDialog.tsx`
- [ ] `DeleteTurnoDialog.tsx`
- [ ] `DeleteUserDialog.tsx`
- [ ] `DeletePEIDialog.tsx`
- [ ] `ConfirmDisciplineRemovalDialog.tsx`
- [ ] `ConfirmDeleteDialog.tsx` (genérico UI)
- [ ] `ResetUserPasswordDialog.tsx`

### Hook Padrão de Permissões
✅ **SEMPRE** use `useUnifiedPermissions()` para verificações de permissão

```typescript
const { 
  hasPermission, 
  hasAnyPermission, 
  isSystemAdmin, 
  isAdministracaoGeral,
  loading 
} = useUnifiedPermissions();
```

### Hooks Deprecated (não usar mais)
- ⚠️ `useIsSystemAdmin()` → Use `useUnifiedPermissions().isSystemAdmin`
- ⚠️ `useAdministracaoGeralAdmin()` → Use `useUnifiedPermissions().isAdministracaoGeral`
- ⚠️ `useUserPermissions()` → Use `useUnifiedPermissions()`

### Componentes Pendentes de Refatoração
- [ ] `UsersTab.tsx` (se usar hooks antigos)
- [ ] `GroupsList.tsx` (se usar hooks antigos)
- [ ] `UsersTable.tsx` (se usar hooks antigos)
- [ ] `CoursesTable.tsx` (se usar hooks antigos)
- [ ] `DisciplinesTable.tsx` (se usar hooks antigos)

## 📝 Notas de Refatoração

### ConfirmActionDialog
Ao refatorar dialogs antigos:
1. Remover imports de AlertDialog
2. Importar `ConfirmActionDialog`
3. Passar props apropriadas
4. Manter `loading` state se houver ação async
5. Adicionar `requireReason` se ação tiver alto impacto

### useUnifiedPermissions
Ao refatorar verificações de permissão:
1. Trocar `useUserPermissions` por `useUnifiedPermissions`
2. Testar com usuário da Administração Geral
3. Verificar que lógica continua funcionando
4. Remover verificações hardcoded se houver

## 🎯 Prioridade de Refatoração

1. **Alta Prioridade** - Dialogs de exclusão (segurança)
2. **Média Prioridade** - Verificações de permissão (funcionalidade)
3. **Baixa Prioridade** - Componentes menos usados

## 🔍 Como Identificar Componentes para Refatorar

Execute o script de auditoria:
```bash
npm run audit:patterns
```

Ele identificará automaticamente todos os componentes que precisam ser atualizados.
