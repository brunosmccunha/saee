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
import { supabase } from '@/integrations/supabase/client';

interface DeleteUserDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => Promise<void>;
  userId?: string;
}

export const DeleteUserDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  userId
}: DeleteUserDialogProps) => {
  const [hasDependencies, setHasDependencies] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [dependencyMessage, setDependencyMessage] = useState('');

  useEffect(() => {
    if (isOpen && userId) {
      void checkDependencies();
    }
  }, [isOpen, userId]);

  const checkDependencies = async (): Promise<void> => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const paeeResult: any = await supabase
        .from('paees')
        .select('*', { count: 'exact', head: true })
        .eq('student_id', userId);
      
      const peiResult: any = await supabase
        .from('peis')
        .select('*', { count: 'exact', head: true })
        .or(`coordinator_id.eq.${userId},teacher_id.eq.${userId}`);
      
      const disciplineResult: any = await supabase
        .from('user_disciplines')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);
      
      const bondResult: any = await supabase
        .from('user_bonds')
        .select('*', { count: 'exact', head: true })
        .eq('user_id', userId);

      const paeeCount = paeeResult.count;
      const peiCount = peiResult.count;
      const disciplineCount = disciplineResult.count;
      const bondCount = bondResult.count;

      const paeeTotal = paeeCount || 0;
      const peiTotal = peiCount || 0;
      const disciplineTotal = disciplineCount || 0;
      const bondTotal = bondCount || 0;

      const hasData = paeeTotal > 0 || peiTotal > 0 || disciplineTotal > 0 || bondTotal > 0;
      setHasDependencies(hasData);

      if (hasData) {
        const messages: string[] = [];
        if (paeeTotal > 0) messages.push(`${paeeTotal} PAEE(s)`);
        if (peiTotal > 0) messages.push(`${peiTotal} PEI(s)`);
        if (disciplineTotal > 0) messages.push(`${disciplineTotal} disciplina(s)`);
        if (bondTotal > 0) messages.push(`${bondTotal} vínculo(s)`);
        
        setDependencyMessage(`Este usuário possui ${messages.join(', ')} cadastrado(s). Remova essas dependências antes de excluir o usuário.`);
      }
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

  const getMessage = (): string => {
    if (hasDependencies) {
      return dependencyMessage;
    }
    return 'Tem certeza que deseja excluir este usuário permanentemente? Esta ação não pode ser desfeita.';
  };

  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>
            {hasDependencies ? '⚠️ Não é possível excluir' : 'Confirmar exclusão'}
          </AlertDialogTitle>
          <AlertDialogDescription>
            {loading ? 'Verificando dependências...' : getMessage()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          {!hasDependencies && (
            <AlertDialogAction 
              onClick={onConfirm}
              disabled={loading || hasDependencies === null}
              className="bg-destructive hover:bg-destructive/90"
            >
              Excluir
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
