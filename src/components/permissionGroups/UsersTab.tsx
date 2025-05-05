
import React from 'react';
import { Button } from '@/components/ui/button';
import { Trash, UserPlus } from 'lucide-react';
import { Profile, UserProfile } from '@/types/permissionGroups';

interface UsersTabProps {
  users: UserProfile[];
  selectedProfile: Profile | null;
  onAddUser: () => void;
  onRemoveUser: (userProfileId: string) => void;
}

const UsersTab: React.FC<UsersTabProps> = ({ 
  users, 
  selectedProfile, 
  onAddUser, 
  onRemoveUser 
}) => {
  return (
    <div className="space-y-4">
      <div className="flex justify-between items-center">
        <h3 className="text-lg font-medium">
          Usuários do Perfil: {selectedProfile?.name}
        </h3>
        <Button
          onClick={onAddUser}
          size="sm"
          className="bg-brasil-green hover:bg-brasil-green/90"
        >
          <UserPlus className="mr-2 h-4 w-4" />
          Adicionar Usuário
        </Button>
      </div>
      
      <div className="border rounded-md divide-y">
        {users.length > 0 ? (
          users.map(userProfile => (
            <div key={userProfile.id} className="p-4 flex justify-between items-center">
              <div>
                <p className="font-medium">
                  {userProfile.user?.name || "Usuário"}
                </p>
                <p className="text-sm text-muted-foreground">
                  {userProfile.user?.email || "Sem email"}
                </p>
                {userProfile.user?.identifier && (
                  <p className="text-xs text-muted-foreground">
                    ID: {userProfile.user.identifier}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => onRemoveUser(userProfile.id)}
              >
                <Trash className="h-4 w-4 text-destructive" />
              </Button>
            </div>
          ))
        ) : (
          <p className="text-center text-muted-foreground py-4">
            Nenhum usuário encontrado neste perfil
          </p>
        )}
      </div>
    </div>
  );
};

export default UsersTab;
