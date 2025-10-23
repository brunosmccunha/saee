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

interface DeleteDisciplineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
  disciplineData: { id: string; name: string; canDelete: boolean } | null;
}

const DeleteDisciplineDialog: React.FC<DeleteDisciplineDialogProps> = ({ 
  open, 
  onOpenChange, 
  onDelete, 
  disciplineData 
}) => {
  if (!disciplineData) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {disciplineData.canDelete ? 'Excluir Disciplina' : 'Desativar Disciplina'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {disciplineData.canDelete 
              ? `Tem certeza que deseja excluir a disciplina "${disciplineData.name}"? Esta ação não pode ser desfeita.`
              : `Esta disciplina possui docentes cadastrados e não pode ser excluída. Deseja desativá-la? A disciplina ficará inativa mas os dados serão preservados.`
            }
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {disciplineData.canDelete ? 'Excluir' : 'Desativar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteDisciplineDialog;
