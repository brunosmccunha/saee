
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus, Users, ShieldAlert, RefreshCw } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link } from 'react-router-dom';
import { useIsSystemAdmin } from '@/hooks/useIsSystemAdmin';

interface UsersHeaderProps {
  onAddClick: () => void;
  onManageLinksClick?: () => void;
}

export const UsersHeader: React.FC<UsersHeaderProps> = ({ onAddClick, onManageLinksClick }) => {
  const isMobile = useIsMobile();
  const { isAdmin, loading } = useIsSystemAdmin();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>Usuários</h1>
        <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
          Gerencie os usuários do sistema PEI.
        </p>
      </div>
      <div className={`flex gap-2 ${isMobile ? 'w-full flex-col' : ''}`}>
        {!loading && isAdmin && (
          <Link to="/user-id-sync">
            <Button 
              variant="outline"
              className={isMobile ? 'w-full text-sm' : ''}
              size={isMobile ? 'sm' : 'default'}
            >
              <RefreshCw className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
              Sincronização de IDs
            </Button>
          </Link>
        )}
        <Link to="/user-audit">
          <Button 
            variant="outline"
            className={isMobile ? 'w-full text-sm' : ''}
            size={isMobile ? 'sm' : 'default'}
          >
            <ShieldAlert className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
            Auditoria
          </Button>
        </Link>
        {onManageLinksClick && (
          <Button 
            onClick={onManageLinksClick}
            variant="outline"
            className={isMobile ? 'w-full text-sm' : ''}
            size={isMobile ? 'sm' : 'default'}
          >
            <Users className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
            Gerenciar Vínculos
          </Button>
        )}
        <Button 
          onClick={onAddClick} 
          className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full text-sm' : ''}`}
          size={isMobile ? 'sm' : 'default'}
        >
          <Plus className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
          Adicionar Usuário
        </Button>
      </div>
    </div>
  );
};
