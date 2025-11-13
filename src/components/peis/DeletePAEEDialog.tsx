import { ConfirmActionDialog } from '@/components/ui/confirm-action-dialog';

interface DeletePAEEDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  paee: { id: string; student?: { name?: string } } | null;
  loading?: boolean;
}

/**
 * ✅ Refatorado para usar ConfirmActionDialog padrão
 */
export const DeletePAEEDialog = ({ 
  isOpen, 
  onOpenChange, 
  onConfirm, 
  paee,
  loading = false
}: DeletePAEEDialogProps) => {
  const studentName = paee?.student?.name || 'estudante';
  
  return (
    <ConfirmActionDialog
      open={isOpen}
      onOpenChange={onOpenChange}
      title="Confirmar exclusão do PAEE"
      description={`Tem certeza que deseja excluir o PAEE do estudante "${studentName}" permanentemente? Esta ação não pode ser desfeita.`}
      actionLabel="Excluir PAEE"
      variant="destructive"
      onConfirm={onConfirm}
      loading={loading}
    />
  );
};
