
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
      <DialogContent className={`max-w-4xl ${isMobile ? 'w-[95vw] max-w-[95vw] h-[90vh] max-h-[90vh] p-4' : 'sm:max-w-[600px] max-h-[80vh]'}`}>
        <DialogHeader className={isMobile ? 'pb-2' : ''}>
          <DialogTitle className={isMobile ? 'text-lg' : 'text-xl'}>Detalhes do Usuário</DialogTitle>
        </DialogHeader>
        
        <div className={`space-y-4 overflow-y-auto ${isMobile ? 'flex-1' : ''}`}>
          {/* Informações Básicas */}
          <div className={`grid ${isMobile ? 'grid-cols-1' : 'grid-cols-2'} gap-4`}>
            <div className="space-y-3">
              <h4 className={`font-semibold ${isMobile ? 'text-base' : 'text-lg'} text-gray-800 border-b pb-2`}>
                Informações Pessoais
              </h4>
              <div className="space-y-3">
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Nome</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{user.name}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">E-mail</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900 break-all`}>{user.email}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Tipo</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{user.type}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Identificador</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{user.identifier}</span>
                </div>
                <div className="bg-gray-50 p-3 rounded-lg">
                  <span className="block text-sm font-medium text-gray-600 mb-1">Cadastrado em</span>
                  <span className={`${isMobile ? 'text-sm' : 'text-base'} text-gray-900`}>{formatDate(user.created_at)}</span>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <UserDisciplinesView 
                user={user} 
                isEditable={false}
              />
            </div>
          </div>
        </div>

        <div className={`flex justify-end pt-4 border-t ${isMobile ? 'mt-auto' : ''}`}>
          <Button 
            variant="outline" 
            onClick={() => onOpenChange(false)}
            className={isMobile ? 'w-full' : ''}
          >
            Fechar
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
};
