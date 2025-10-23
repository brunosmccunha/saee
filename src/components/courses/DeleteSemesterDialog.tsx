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
} from '@/components/ui/alert-dialog';

interface DeleteSemesterDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
  semesterData: { id: string; semester: number; canDelete: boolean } | null;
}

const DeleteSemesterDialog: React.FC<DeleteSemesterDialogProps> = ({ 
  open, 
  onOpenChange, 
  onDelete, 
  semesterData 
}) => {
  if (!semesterData) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {semesterData.canDelete ? 'Excluir Semestre' : 'Desativar Semestre'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {semesterData.canDelete 
              ? `Tem certeza que deseja excluir o ${semesterData.semester}º semestre? Esta ação não pode ser desfeita.`
              : `Este semestre possui disciplinas cadastradas e não pode ser excluído. Deseja desativá-lo? O semestre ficará inativo mas os dados serão preservados.`
            }
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {semesterData.canDelete ? 'Excluir' : 'Desativar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteSemesterDialog;
