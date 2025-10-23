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

interface DeleteYearDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
  yearData: { id: string; year: number; canDelete: boolean } | null;
}

const DeleteYearDialog: React.FC<DeleteYearDialogProps> = ({ 
  open, 
  onOpenChange, 
  onDelete, 
  yearData 
}) => {
  if (!yearData) return null;

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {yearData.canDelete ? 'Excluir Ano' : 'Desativar Ano'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {yearData.canDelete 
              ? `Tem certeza que deseja excluir o ${yearData.year}º ano? Esta ação não pode ser desfeita.`
              : `Este ano possui semestres cadastrados e não pode ser excluído. Deseja desativá-lo? O ano ficará inativo mas os dados serão preservados.`
            }
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onDelete}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {yearData.canDelete ? 'Excluir' : 'Desativar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteYearDialog;
