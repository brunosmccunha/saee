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
import { Discipline } from '@/hooks/useDisciplines';
import { supabase } from '@/integrations/supabase/client';

interface DeleteDisciplineDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  discipline: Discipline | null;
}

export const DeleteDisciplineDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  discipline
}: DeleteDisciplineDialogProps) => {
  const [hasDependencies, setHasDependencies] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (isOpen && discipline?.id) {
      void checkDependencies();
    }
  }, [isOpen, discipline?.id]);

  const checkDependencies = async (): Promise<void> => {
    if (!discipline?.id) return;
    
    setLoading(true);
    try {
      const disciplineId: string = discipline.id;
      
      const coursesResult: any = await supabase
        .from('course_disciplines')
        .select('*', { count: 'exact', head: true })
        .eq('discipline_id', disciplineId);
      
      const teachersResult: any = await supabase
        .from('user_disciplines')
        .select('*', { count: 'exact', head: true })
        .eq('discipline_id', disciplineId);
      
      const coursesCount = coursesResult.count;
      const teachersCount = teachersResult.count;

      const hasData = (coursesCount || 0) > 0 || (teachersCount || 0) > 0;
      setHasDependencies(hasData);
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

  const getMessage = (): string => {
    if (hasDependencies) {
      return `A disciplina "${discipline?.name}" está vinculada a cursos ou possui docentes cadastrados. Ela será desativada e não aparecerá mais nas listagens, mas os dados serão preservados.`;
    }
    return `Tem certeza que deseja excluir a disciplina "${discipline?.name}" permanentemente? Esta ação não pode ser desfeita.`;
  };

  const getActionLabel = (): string => {
    return hasDependencies ? 'Desativar' : 'Excluir';
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>{hasDependencies ? 'Desativar Disciplina' : 'Confirmar exclusão'}</AlertDialogTitle>
          <AlertDialogDescription>
            {loading ? 'Verificando dependências...' : getMessage()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            disabled={loading || hasDependencies === null}
            className="bg-destructive hover:bg-destructive/90"
          >
            {getActionLabel()}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
