
import React from 'react';
import { Button } from '@/components/ui/button';
import { Plus } from 'lucide-react';

interface UsersHeaderProps {
  onAddUser: () => void;
}

export const UsersHeader: React.FC<UsersHeaderProps> = ({ onAddUser }) => {
  return (
    <div className="flex justify-between items-center mb-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">Usuários</h1>
        <p className="text-muted-foreground">
          Gerencie os usuários do sistema PEI.
        </p>
      </div>
      <Button 
        onClick={onAddUser} 
        className="bg-brasil-green hover:bg-brasil-green/90"
      >
        <Plus className="mr-2 h-4 w-4" />
        Adicionar Usuário
      </Button>
    </div>
  );
};
