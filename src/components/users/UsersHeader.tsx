
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Plus, Users, RefreshCw, AlertTriangle, KeyRound } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';
import { Link } from 'react-router-dom';
import { useUnifiedPermissions } from '@/hooks/useUnifiedPermissions';

interface UsersHeaderProps {
  onAddClick: () => void;
  onManageLinksClick?: () => void;
  onRecoverClick?: () => void;
  desynchronizedCount?: number;
  onManageCodesClick?: () => void;
}

export const UsersHeader: React.FC<UsersHeaderProps> = ({ 
  onAddClick, 
  onManageLinksClick, 
  onRecoverClick,
  desynchronizedCount = 0,
  onManageCodesClick
}) => {
  const isMobile = useIsMobile();
  const { isSystemAdmin, loading } = useUnifiedPermissions();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>Usuários</h1>
        <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
          Gerencie os usuários do sistema PEI.
        </p>
      </div>
      <div className={`flex gap-2 ${isMobile ? 'w-full flex-col' : ''}`}>
        {!loading && isSystemAdmin && desynchronizedCount > 0 && onRecoverClick && (
          <Button 
            onClick={onRecoverClick}
            variant="destructive"
            className={isMobile ? 'w-full text-sm' : ''}
            size={isMobile ? 'sm' : 'default'}
          >
            <AlertTriangle className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
            Recuperar Usuários
            <Badge variant="secondary" className="ml-2">{desynchronizedCount}</Badge>
          </Button>
        )}
        {!loading && isSystemAdmin && (
          <>
            <Link to="/gerenciar-codigos-ativacao">
              <Button 
                variant="outline"
                className={isMobile ? 'w-full text-sm' : ''}
                size={isMobile ? 'sm' : 'default'}
              >
                <KeyRound className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
                Códigos de Ativação
              </Button>
            </Link>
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
          </>
        )}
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
