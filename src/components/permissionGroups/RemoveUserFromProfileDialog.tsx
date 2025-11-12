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
import { useDialogActivity } from '@/hooks/useDialogActivity';

interface RemoveUserFromProfileDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onConfirm: () => void;
  userName?: string;
  profileName?: string;
}

export const RemoveUserFromProfileDialog = ({
  open,
  onOpenChange,
  onConfirm,
  userName,
  profileName
}: RemoveUserFromProfileDialogProps) => {
  useDialogActivity(open);

  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogContent>
        <AlertDialogHeader>
          <AlertDialogTitle>Confirmar remoção</AlertDialogTitle>
          <AlertDialogDescription>
            Tem certeza que deseja remover <strong>{userName || 'este usuário'}</strong> do perfil <strong>{profileName || 'selecionado'}</strong>?
            <br /><br />
            Esta ação não pode ser desfeita e o usuário perderá todas as permissões associadas a este perfil.
          </AlertDialogDescription>
        </AlertDialogHeader>
        <AlertDialogFooter>
          <AlertDialogCancel>Cancelar</AlertDialogCancel>
          <AlertDialogAction 
            onClick={() => {
              onConfirm();
              onOpenChange(false);
            }}
            className="bg-destructive hover:bg-destructive/90"
          >
            Remover
          </AlertDialogAction>
        </AlertDialogFooter>
      </AlertDialogContent>
    </AlertDialog>
  );
};
