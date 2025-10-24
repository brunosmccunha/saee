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
      checkDependencies();
    }
  }, [isOpen, discipline?.id]);

  const checkDependencies = async () => {
    if (!discipline?.id) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('discipline_has_course_dependencies', {
        discipline_uuid: discipline.id
      }) as { data: boolean; error: any };

      if (error) throw error;
      setHasDependencies(data);
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

  const getMessage = () => {
    if (hasDependencies) {
      return `A disciplina "${discipline?.name}" está vinculada a cursos ou possui docentes cadastrados. Ela será desativada e não aparecerá mais nas listagens, mas os dados serão preservados.`;
    }
    return `Tem certeza que deseja excluir a disciplina "${discipline?.name}" permanentemente? Esta ação não pode ser desfeita.`;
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
            {hasDependencies ? 'Desativar' : 'Excluir'}
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
