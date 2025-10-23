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

interface Teacher {
  id: string;
  name: string;
  role: string;
  canDelete: boolean;
}

interface DeleteTeacherDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => void;
  teacherData: Teacher | null;
}

export const DeleteTeacherDialog: React.FC<DeleteTeacherDialogProps> = ({
  open,
  onOpenChange,
  onDelete,
  teacherData
}) => {
  if (!teacherData) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {teacherData.canDelete ? 'Confirmar Exclusão' : 'Desativar Docente'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {teacherData.canDelete ? (
              <>
                Tem certeza que deseja excluir o docente <strong>{teacherData.name}</strong> ({teacherData.role === 'titular' ? 'Titular' : 'Substituto'})?
              </>
            ) : (
              <>
                O docente <strong>{teacherData.name}</strong> possui dados vinculados (PEAs, RAIs) e não pode ser excluído.
                <br /><br />
                Deseja <strong>desativá-lo</strong>? Ele não aparecerá mais para seleção, mas os dados serão preservados.
              </>
            )}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction onClick={onDelete}>
            {teacherData.canDelete ? 'Excluir' : 'Desativar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
