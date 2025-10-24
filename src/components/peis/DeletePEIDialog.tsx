import { useState, useEffect } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';

interface PEI {
  id: string;
  studentName: string;
  matriculation: string;
  course: string;
  status: string;
  updatedAt: string;
}

interface DeletePEIDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  pei: PEI | null;
}

export const DeletePEIDialog = ({
  isOpen,
  onOpenChange,
  onConfirm,
  pei
}: DeletePEIDialogProps) => {
  const [hasDependencies, setHasDependencies] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [dependencyMessage, setDependencyMessage] = useState('');

  useEffect(() => {
    if (isOpen && pei?.id) {
      void checkDependencies();
    }
  }, [isOpen, pei?.id]);

  const checkDependencies = async (): Promise<void> => {
    if (!pei?.id) return;
    
    setLoading(true);
    try {
      const peiId: string = pei.id;
      
      const moduleResult: any = await supabase
        .from('pei_modules')
        .select('*', { count: 'exact', head: true })
        .eq('pei_id', peiId);
      
      const disciplineResult: any = await supabase
        .from('pei_disciplines')
        .select('*', { count: 'exact', head: true })
        .eq('pei_id', peiId);

      const moduleCount = moduleResult.count;
      const disciplineCount = disciplineResult.count;

      const moduleTotal = moduleCount || 0;
      const disciplineTotal = disciplineCount || 0;

      const hasData = moduleTotal > 0 || disciplineTotal > 0;
      setHasDependencies(hasData);

      if (hasData) {
        const messages: string[] = [];
        if (moduleTotal > 0) messages.push(`${moduleTotal} módulo(s)`);
        if (disciplineTotal > 0) messages.push(`${disciplineTotal} disciplina(s)`);
        
        setDependencyMessage(`Este PEI possui ${messages.join(' e ')} cadastrado(s). Remova essas dependências antes de excluir o PEI.`);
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
    return `Tem certeza que deseja excluir o PEI do estudante "${pei?.studentName}" permanentemente? Esta ação não pode ser desfeita.`;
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
