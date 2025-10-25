
import React from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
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
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h3 className="text-base sm:text-lg font-medium">
          Usuários do Perfil: <span className="text-brasil-green">{selectedProfile?.name}</span>
        </h3>
        <Button
          onClick={onAddUser}
          size="sm"
          className="bg-brasil-green hover:bg-brasil-green/90 w-full sm:w-auto"
        >
          <UserPlus className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" />
          <span className="text-xs sm:text-sm">Adicionar Usuário</span>
        </Button>
      </div>
      
      <div className="border rounded-md divide-y">
        {users.length > 0 ? (
          users.map(userProfile => (
            <div key={userProfile.id} className="p-3 sm:p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex-1 min-w-0 space-y-2">
                <div>
                  <p className="font-medium text-sm sm:text-base truncate">
                    {userProfile.user?.name || "Usuário"}
                  </p>
                  <p className="text-xs sm:text-sm text-muted-foreground truncate">
                    {userProfile.user?.email || "Sem email"}
                  </p>
                </div>
                
                {/* Exibir vínculos de estudantes */}
                {userProfile.user?.type === 'Estudante' && userProfile.studentBonds && userProfile.studentBonds.length > 0 && (
                  <div className="flex flex-wrap gap-1">
                    {userProfile.studentBonds.map((bond) => (
                      <Badge key={bond.bondId} variant="outline" className="text-xs">
                        {bond.identifier} - {bond.courseName} ({bond.turno})
                        {!bond.active && ' - Inativo'}
                      </Badge>
                    ))}
                  </div>
                )}
                
                {/* Exibir matrícula/CPF para staff */}
                {userProfile.user?.type && ['Docente', 'TAE', 'Colaborador Externo'].includes(userProfile.user.type) && userProfile.user?.identifier && (
                  <p className="text-xs text-muted-foreground">
                    {userProfile.user.type === 'Docente' || userProfile.user.type === 'TAE' ? 'Matrícula' : 'CPF'}: {userProfile.user.identifier}
                  </p>
                )}
              </div>
              <Button
                variant="outline"
                size="icon"
                className="shrink-0 w-8 h-8 sm:w-10 sm:h-10"
                onClick={() => onRemoveUser(userProfile.id)}
                title="Remover usuário"
              >
                <Trash className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
              </Button>
            </div>
          ))
        ) : (
          <p className="text-center text-muted-foreground py-6 text-sm">
            Nenhum usuário encontrado neste perfil
          </p>
        )}
      </div>
    </div>
  );
};

export default UsersTab;
