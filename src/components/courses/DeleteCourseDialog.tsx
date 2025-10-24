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
import { Course } from '@/types/courseTypes';
import { useCourseDependencies } from '@/hooks/useCourseDependencies';

interface DeleteCourseDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onDelete: () => Promise<void>;
  course: Course | null;
}

const DeleteCourseDialog = ({ 
  open, 
  onOpenChange, 
  onDelete, 
  course 
}: DeleteCourseDialogProps) => {
  const { hasDependencies, loading } = useCourseDependencies(course?.id, open);

  const getMessage = () => {
    if (hasDependencies) {
      return `Este curso possui períodos ou disciplinas cadastrados e não pode ser excluído. Ele será desativado e não aparecerá mais nas listagens, mas os dados serão preservados.`;
    }
    return `Tem certeza que deseja excluir o curso "${course?.name}" permanentemente? Esta ação não pode ser desfeita.`;
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{hasDependencies ? 'Desativar Curso' : 'Excluir Curso'}</AlertDialogTitle>
          <AlertDialogDescription>
            {loading ? 'Verificando dependências...' : getMessage()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onDelete}
            disabled={loading || hasDependencies === null}
            className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {hasDependencies ? 'Desativar' : 'Excluir'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteCourseDialog;
