import { useState, useEffect } from 'react';
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { supabase } from '@/integrations/supabase/client';
import { useIsMobile } from '@/hooks/use-mobile';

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
  const isMobile = useIsMobile();
  const [hasDependencies, setHasDependencies] = useState<boolean | null>(null);
  const [loading, setLoading] = useState(false);
  const [dependencyMessage, setDependencyMessage] = useState('');

  useEffect(() => {
    if (isOpen && pei?.id) {
      checkDependencies();
    }
  }, [isOpen, pei?.id]);

  const checkDependencies = async () => {
    if (!pei?.id) return;
    
    setLoading(true);
    try {
      const result: any = await supabase.rpc('pei_has_dependencies', {
        pei_uuid: pei.id
      });

      if (result.error) throw result.error;
      
      const data = result.data;
      setHasDependencies(data.has_dependencies);

      if (data.has_dependencies) {
        const messages: string[] = [];
        if (data.module_count > 0) messages.push(`${data.module_count} módulo(s)`);
        if (data.discipline_count > 0) messages.push(`${data.discipline_count} disciplina(s)`);
        
        setDependencyMessage(`Este PEI possui ${messages.join(' e ')} cadastrado(s). Remova essas dependências antes de excluir o PEI.`);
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
    return `Tem certeza que deseja excluir o PEI do estudante "${pei?.studentName}" permanentemente? Esta ação não pode ser desfeita.`;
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
