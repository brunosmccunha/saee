import React from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface DeleteTurnoDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: () => void;
  turno: string;
  hasDisciplines: boolean;
}

export const DeleteTurnoDialog: React.FC<DeleteTurnoDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  turno,
  hasDisciplines,
}) => {
  const getTurnoLabel = (t: string) => {
    const labels: Record<string, string> = {
      'Matutino': 'Matutino',
      'Vespertino': 'Vespertino',
      'Noturno': 'Noturno',
      'Integral': 'Integral'
    };
    return labels[t] || t;
  };

  if (hasDisciplines) {
    return (
      <AlertDialog open={isOpen} onOpenChange={onClose}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Não é possível excluir o turno</AlertDialogTitle>
            <AlertDialogDescription>
              O turno {getTurnoLabel(turno)} possui disciplinas cadastradas. 
              Para excluir este turno, primeiro remova ou transfira todas as disciplinas associadas.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Entendi</AlertDialogCancel>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    );
  }

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar exclusão do turno</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja excluir o turno {getTurnoLabel(turno)}? Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={onClose}>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={() => { onConfirm(); onClose(); }} className="bg-destructive hover:bg-destructive/90">
            Excluir
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};