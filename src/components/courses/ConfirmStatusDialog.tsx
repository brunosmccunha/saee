import React from 'react';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface ConfirmStatusDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  type: 'year' | 'semester' | 'discipline' | 'teacher';
  name: string;
  currentStatus: boolean; // true = ativo, false = inativo
}

export const ConfirmStatusDialog: React.FC<ConfirmStatusDialogProps> = ({
  open,
  onOpenChange,
  onConfirm,
  type,
  name,
  currentStatus
}) => {
  const typeLabels = {
    year: 'ano',
    semester: 'semestre',
    discipline: 'disciplina',
    teacher: 'docente'
  };

  const action = currentStatus ? 'desativar' : 'ativar';
  const actionCapitalized = currentStatus ? 'Desativar' : 'Ativar';

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {actionCapitalized} {typeLabels[type]}?
          </AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja <strong>{action}</strong> {currentStatus ? 'o' : 'a'} {typeLabels[type]} <strong>{name}</strong>?
            {!currentStatus && (
              <>
                <br /><br />
                Ao ativar, este item voltará a aparecer nas listagens e estará disponível para uso.
              </>
            )}
            {currentStatus && (
              <>
                <br /><br />
                Ao desativar, este item não aparecerá mais nas listagens, mas os dados serão preservados.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onConfirm}>
            {actionCapitalized}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
