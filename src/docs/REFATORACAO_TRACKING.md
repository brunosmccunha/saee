# Índice de Componentes Refatorados

Este arquivo rastreia quais componentes já foram refatorados para seguir os novos padrões.

## ✅ Componentes Totalmente Refatorados

### Dialogs de Confirmação
- [x] `RemoveUserFromProfileDialog.tsx` - Usa `ConfirmActionDialog`
- [x] `DeletePeriodDialog.tsx` - Usa `ConfirmActionDialog`
- [x] `DeletePAEEDialog.tsx` - Usa `ConfirmActionDialog`

### Permissões
- [x] `DisciplineRemovalHistory.tsx` - Usa `useUnifiedPermissions`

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

### Permissões (trocar useUserPermissions por useUnifiedPermissions)
- [ ] `ProfilesTab.tsx`
- [ ] `UsersTab.tsx`
- [ ] `GroupsList.tsx`
- [ ] `UsersTable.tsx`
- [ ] `CoursesTable.tsx`
- [ ] `DisciplinesTable.tsx`
- [ ] `RoleBasedAccess.tsx` (pode precisar de adaptação)
- [ ] Todos os componentes de formulários que verificam permissões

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
