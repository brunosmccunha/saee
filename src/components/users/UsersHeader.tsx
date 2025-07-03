
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';
import { useIsMobile } from '@/hooks/use-mobile';

interface UsersHeaderProps {
  onAddClick: () => void;
}

export const UsersHeader: React.FC<UsersHeaderProps> = ({ onAddClick }) => {
  const isMobile = useIsMobile();

  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
      <div>
        <h1 className={`${isMobile ? 'text-xl' : 'text-2xl'} font-bold tracking-tight`}>Usuários</h1>
        <p className={`text-muted-foreground ${isMobile ? 'text-sm' : 'text-base'}`}>
          Gerencie os usuários do sistema PEI.
        </p>
      </div>
      <Button 
        onClick={onAddClick} 
        className={`bg-brasil-green hover:bg-brasil-green/90 ${isMobile ? 'w-full text-sm' : ''}`}
        size={isMobile ? 'sm' : 'default'}
      >
        <Plus className={`mr-2 ${isMobile ? 'h-3 w-3' : 'h-4 w-4'}`} />
        Adicionar Usuário
      </Button>
    </div>
  );
};
