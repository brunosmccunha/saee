import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from '@/components/ui/alert-dialog';
import { useIsMobile } from '@/hooks/use-mobile';

interface DeletePAEEDialogProps {
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  paee: { id: string; student?: { name?: string } } | null;
}

export const DeletePAEEDialog = ({ isOpen, onOpenChange, onConfirm, paee }: DeletePAEEDialogProps) => {
  const isMobile = useIsMobile();
  const studentName = paee?.student?.name || 'estudante';
  
  return (
    <AlertDialog open={isOpen} onOpenChange={onOpenChange}>
      <AlertDialogContent className={isMobile ? "w-[95vw]" : ""}>
        <AlertDialogHeader>
          <AlertDialogTitle className={isMobile ? "text-base" : "text-lg"}>
            Confirmar exclusão do PAEE
          </AlertDialogTitle>
          <AlertDialogDescription className={isMobile ? "text-xs" : "text-sm"}>
            Tem certeza que deseja excluir o PAEE do estudante "{studentName}" permanentemente? 
            Esta ação não pode ser desfeita.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter className={isMobile ? "flex-col gap-2" : ""}>
          <AlertDialogCancel className={isMobile ? "w-full m-0" : ""}>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={onConfirm}
            className={`bg-destructive hover:bg-destructive/90 ${isMobile ? 'w-full' : ''}`}
          >
            Excluir PAEE
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
