import React from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';

interface ConfirmAddDisciplineDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirm: (addToAllTurnos: boolean) => void;
  turno: string;
  allTurnos: string[];
}

export const ConfirmAddDisciplineDialog: React.FC<ConfirmAddDisciplineDialogProps> = ({
  isOpen,
  onClose,
  onConfirm,
  turno,
  allTurnos,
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

  return (
    <AlertDialog open={isOpen} onOpenChange={onClose}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Adicionar disciplina em múltiplos turnos?</AlertDialogTitle>
          <AlertDialogDescription className="space-y-2">
            <p>
              Este semestre possui {allTurnos.length} turnos cadastrados: {allTurnos.map(getTurnoLabel).join(', ')}.
            </p>
            <p>
              Você está adicionando uma disciplina a partir do turno <strong>{getTurnoLabel(turno)}</strong>.
            </p>
            <p>
              Deseja adicionar esta disciplina apenas no turno {getTurnoLabel(turno)} ou em todos os turnos cadastrados?
            </p>
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel onClick={() => { onConfirm(false); onClose(); }}>
            Apenas {getTurnoLabel(turno)}
          </AlertDialogCancel>
          <AlertDialogAction onClick={() => { onConfirm(true); onClose(); }}>
            Todos os turnos
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};