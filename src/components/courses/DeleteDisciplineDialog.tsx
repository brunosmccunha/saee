import React, { useState, useEffect } from 'react';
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
import { canRemoveCourseDiscipline } from '@/services/courseService';

interface DeleteDisciplineDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
  disciplineData: { 
    id: string; 
    name: string; 
    periodId: string;
  } | null;
}

const DeleteDisciplineDialog: React.FC<DeleteDisciplineDialogProps> = ({ 
  open, 
  onOpenChange, 
  onDelete, 
  disciplineData 
}) => {
  const [canRemove, setCanRemove] = useState(true);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const checkDependencies = async () => {
      if (!disciplineData || !open) return;
      
      setLoading(true);
      try {
        const result = await canRemoveCourseDiscipline(
          disciplineData.id,
          disciplineData.periodId
        );
        setCanRemove(result.canRemove);
      } catch (error) {
        console.error('Erro ao verificar dependências:', error);
        setCanRemove(false);
      } finally {
        setLoading(false);
      }
    };

    checkDependencies();
  }, [disciplineData, open]);

  if (!disciplineData) return null;

  const getMessage = () => {
    if (loading) {
      return 'Verificando dependências...';
    }
    
    if (canRemove) {
      return `Tem certeza que deseja remover a disciplina "${disciplineData.name}" deste período? Esta ação não pode ser desfeita.`;
    }
    
    return `Esta disciplina possui histórico de PEIs/PEAs e não pode ser removida. Deseja desativá-la? Ela será removida das opções disponíveis mas o histórico será preservado.`;
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {canRemove ? 'Remover Disciplina do Período' : 'Desativar Disciplina'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {getMessage()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel disabled={loading}>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onDelete}
            disabled={loading}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {canRemove ? 'Remover' : 'Desativar'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteDisciplineDialog;
