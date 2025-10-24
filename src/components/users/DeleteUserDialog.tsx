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
      checkDependencies();
    }
  }, [isOpen, userId]);

  const checkDependencies = async () => {
    if (!userId) return;
    
    setLoading(true);
    try {
      const { data, error } = await supabase.rpc('user_has_dependencies', {
        user_uuid: userId
      }) as { data: any; error: any };

      if (error) throw error;

      const paeeCount = data.paee_count || 0;
      const peiCount = data.pei_count || 0;
      const disciplineCount = data.discipline_count || 0;
      const bondCount = data.bond_count || 0;

      setHasDependencies(data.has_dependencies);

      if (data.has_dependencies) {
        const messages: string[] = [];
        if (paeeCount > 0) messages.push(`${paeeCount} PAEE(s)`);
        if (peiCount > 0) messages.push(`${peiCount} PEI(s)`);
        if (disciplineCount > 0) messages.push(`${disciplineCount} disciplina(s)`);
        if (bondCount > 0) messages.push(`${bondCount} vínculo(s)`);
        
        setDependencyMessage(`Este usuário possui ${messages.join(', ')} cadastrado(s). Remova essas dependências antes de excluir o usuário.`);
      }
    } catch (error) {
      console.error('Erro ao verificar dependências:', error);
      setHasDependencies(false);
    } finally {
      setLoading(false);
    }
  };

  const getMessage = () => {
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
