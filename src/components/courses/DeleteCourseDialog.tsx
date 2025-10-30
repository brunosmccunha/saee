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
      const result: any = await supabase.rpc('course_has_dependencies', {
        course_uuid: course.id
      });

      if (result.error) throw result.error;
      setHasDependencies(result.data as boolean);
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

  const getMessage = () => {
    if (hasDependencies) {
      return `Este curso possui períodos, disciplinas ou vínculos de usuários (ativos ou históricos) cadastrados e não pode ser excluído. Ele será desativado e não aparecerá mais nas listagens, mas os dados serão preservados.`;
    }
    return `Tem certeza que deseja excluir o curso "${course?.name}" permanentemente? Esta ação não pode ser desfeita.`;
  };

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent className="w-[95vw] sm:max-w-lg">
        <AlertDialogHeader>
          <AlertDialogTitle className="text-base sm:text-lg">
            {hasDependencies ? 'Desativar Curso' : 'Excluir Curso'}
          </AlertDialogTitle>
          <AlertDialogDescription className="text-sm">
            {loading ? 'Verificando dependências...' : getMessage()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className="flex-col sm:flex-row gap-2">
          <AlertDialogCancel className="w-full sm:w-auto">Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onDelete}
            disabled={loading || hasDependencies === null}
            className="w-full sm:w-auto bg-destructive text-destructive-foreground hover:bg-destructive/90"
          >
            {hasDependencies ? 'Desativar' : 'Excluir'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};

export default DeleteCourseDialog;
