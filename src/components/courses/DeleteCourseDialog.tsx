import { useState, useEffect } from 'react';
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
import { supabase } from '@/integrations/supabase/client';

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
  const [hasDependencies, setHasDependencies] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (open && course?.id) {
      checkDependencies();
    }
  }, [open, course?.id]);

  const checkDependencies = async () => {
    if (!course?.id) return;
    
    setLoading(true);
    try {
      const periodsResult: any = await supabase
        .from('course_periods')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', course.id);
      
      const disciplinesResult: any = await supabase
        .from('course_disciplines')
        .select('*', { count: 'exact', head: true })
        .eq('course_id', course.id);

      const hasData = (periodsResult.count || 0) > 0 || (disciplinesResult.count || 0) > 0;
      setHasDependencies(hasData);
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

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
