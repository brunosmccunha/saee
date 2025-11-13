import React, { useState } from 'react';
import { ConfirmActionDialog } from '@/components/ui/confirm-action-dialog';

interface DeletePeriodDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  periodNumber: number;
  periodType: 'year' | 'period';
  loading?: boolean;
}

/**
 * ✅ Refatorado para usar ConfirmActionDialog padrão
 */
export const DeletePeriodDialog: React.FC<DeletePeriodDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  periodNumber,
  periodType,
  loading = false
}) => {
  const [isDeleting, setIsDeleting] = useState(false);
  const label = periodType === 'year' ? 'ano' : 'período';

  const handleConfirm = async () => {
    setIsDeleting(true);
    try {
      await onConfirm();
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <ConfirmActionDialog
      open={open}
      onOpenChange={onOpenChange}
      title="Confirmar exclusão"
      description={`Tem certeza que deseja excluir o ${periodNumber}º ${label}? Esta ação removerá permanentemente este registro e todas as disciplinas associadas.`}
      actionLabel="Excluir"
      variant="destructive"
      onConfirm={handleConfirm}
      loading={isDeleting || loading}
    />
  );
};
