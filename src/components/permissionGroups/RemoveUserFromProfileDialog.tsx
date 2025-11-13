import { ConfirmActionDialog } from '@/components/ui/confirm-action-dialog';

interface RemoveUserFromProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  userName?: string;
  profileName?: string;
  loading?: boolean;
}

/**
 * ✅ Refatorado para usar ConfirmActionDialog padrão
 */
export const RemoveUserFromProfileDialog = ({
  open,
  onOpenChange,
  onConfirm,
  userName,
  profileName,
  loading = false
}: RemoveUserFromProfileDialogProps) => {
  return (
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Confirmar remoção"
      description={`Tem certeza que deseja remover ${userName || 'este usuário'} do perfil ${profileName || 'selecionado'}? Esta ação não pode ser desfeita e o usuário perderá todas as permissões associadas a este perfil.`}
      actionLabel="Remover"
      variant="destructive"
      onConfirm={onConfirm}
      loading={loading}
    />
  );
};
