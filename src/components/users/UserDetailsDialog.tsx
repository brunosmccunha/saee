
import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { User } from '@/hooks/useUsers';
import { UserDisciplinesView } from './UserDisciplinesView';
import { format } from 'date-fns';
import { pt } from 'date-fns/locale';
import { useIsMobile } from '@/hooks/use-mobile';

interface UserDetailsDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  user: User | null;
}

export const UserDetailsDialog: React.FC<UserDetailsDialogProps> = ({
  open,
  onOpenChange,
  user
}) => {
  const isMobile = useIsMobile();

  if (!user) return null;

  const formatDate = (dateString: string) => {
    try {
      return format(new Date(dateString), 'dd/MM/yyyy HH:mm', { locale: pt });
    } catch (e) {
      return dateString;
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className={`${isMobile ? 'w-[95vw] max-w-[95vw] h-[90vh] max-h-[90vh]' : 'sm:max-w-[600px]'}`}>
        <DialogHeader>
          <DialogTitle>Detalhes do Usuário</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6 overflow-y-auto">
          {/* Informações Básicas */}
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
            <div>
              <h4 className="font-medium mb-2">Informações Pessoais</h4>
              <div className="space-y-2 text-sm">
                <div>
                  <span className="font-medium">Nome:</span> {user.name}
                </div>
                <div>
                  <span className="font-medium">E-mail:</span> 
                  <span className="break-all ml-1">{user.email}</span>
                </div>
                <div>
                  <span className="font-medium">Tipo:</span> {user.type}
                </div>
                <div>
                  <span className="font-medium">Identificador:</span> {user.identifier}
                </div>
                <div>
                  <span className="font-medium">Cadastrado em:</span> {formatDate(user.created_at)}
                </div>
              </div>
            </div>

            <div>
              <UserDisciplinesView user={user} isEditable={true} />
            </div>
          </div>
        </div>

        <div className="flex justify-end pt-4 border-t">
          <Button variant="outline" onClick={() => onOpenChange(false)}>
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
