
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface UsersHeaderProps {
  onAddUser: () => void;
}

export const UsersHeader: React.FC<UsersHeaderProps> = ({ onAddUser }) => {
  return (
    <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 mb-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Usuários</h1>
        <p className="text-muted-foreground text-sm sm:text-base">
          Gerencie os usuários do sistema PEI.
        </p>
      </div>
      <Button 
        onClick={onAddUser} 
        className="bg-brasil-green hover:bg-brasil-green/90 w-full sm:w-auto"
      >
        <Plus className="mr-2 h-4 w-4" />
        Adicionar Usuário
      </Button>
    </div>
  );
};
