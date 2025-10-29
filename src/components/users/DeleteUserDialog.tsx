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
import { useIsMobile } from '@/hooks/use-mobile';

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
  const isMobile = useIsMobile();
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
      const result: any = await supabase.rpc('user_has_dependencies', {
        user_uuid: userId
      });

      if (result.error) throw result.error;
      
      const data = result.data;
      setHasDependencies(data.has_dependencies);

      if (data.has_dependencies) {
        const messages: string[] = [];
        if (data.paee_count > 0) messages.push(`${data.paee_count} PAEE(s)`);
        if (data.pei_count > 0) messages.push(`${data.pei_count} PEI(s)`);
        if (data.discipline_count > 0) messages.push(`${data.discipline_count} disciplina(s)`);
        if (data.bond_count > 0) messages.push(`${data.bond_count} vínculo(s)`);
        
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
      <AlertDialogContent className={isMobile ? "w-[95vw]" : ""}>
        <AlertDialogHeader>
          <AlertDialogTitle className={isMobile ? "text-base" : "text-lg"}>
            {hasDependencies ? '⚠️ Não é possível excluir' : 'Confirmar exclusão'}
          </AlertDialogTitle>
          <AlertDialogDescription className={isMobile ? "text-xs" : "text-sm"}>
            {loading ? 'Verificando dependências...' : getMessage()}
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className={isMobile ? "flex-col gap-2" : ""}>
          <AlertDialogCancel className={isMobile ? "w-full m-0" : ""}>Cancelar</AlertDialogCancel>
          {!hasDependencies && (
            <AlertDialogAction 
              onClick={onConfirm}
              disabled={loading || hasDependencies === null}
              className={`bg-destructive hover:bg-destructive/90 ${isMobile ? 'w-full' : ''}`}
            >
              Excluir
            </AlertDialogAction>
          )}
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
