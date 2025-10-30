
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import { Trash, UserPlus, CheckSquare, Users } from 'lucide-react';
import { Profile, UserProfile } from '@/types/permissionGroups';

interface UsersTabProps {
  users: UserProfile[];
  selectedProfile: Profile | null;
  onAddUser: () => void;
  onBulkAddUsers?: () => void;
  onRemoveUser: (userProfileId: string) => void;
  onRemoveMultipleUsers?: (userProfileIds: string[]) => void;
}

const UsersTab: React.FC<UsersTabProps> = ({ 
  users, 
  selectedProfile, 
  onAddUser,
  onBulkAddUsers,
  onRemoveUser,
  onRemoveMultipleUsers
}) => {
  const [isMultiSelectMode, setIsMultiSelectMode] = useState(false);
  const [selectedUserIds, setSelectedUserIds] = useState<string[]>([]);

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleRemoveMultiple = () => {
    if (onRemoveMultipleUsers && selectedUserIds.length > 0) {
      onRemoveMultipleUsers(selectedUserIds);
      setSelectedUserIds([]);
      setIsMultiSelectMode(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <h3 className="text-base sm:text-lg font-medium">
          Usuários do Perfil: <span className="text-brasil-green">{selectedProfile?.name}</span>
        </h3>
        <div className="flex gap-2 w-full sm:w-auto">
          {isMultiSelectMode && selectedUserIds.length > 0 && (
            <Button
              onClick={handleRemoveMultiple}
              variant="destructive"
              size="sm"
              className="flex-1 sm:flex-initial"
            >
              <Trash className="mr-2 h-4 w-4" />
              Remover ({selectedUserIds.length})
            </Button>
          )}
          <Button
            onClick={() => {
              setIsMultiSelectMode(!isMultiSelectMode);
              setSelectedUserIds([]);
            }}
            variant={isMultiSelectMode ? "default" : "outline"}
            size="sm"
            className="flex-1 sm:flex-initial"
          >
            <CheckSquare className="mr-2 h-4 w-4" />
            {isMultiSelectMode ? "Cancelar" : "Selecionar"}
          </Button>
          <Button
            onClick={onAddUser}
            size="sm"
            className="bg-brasil-green hover:bg-brasil-green/90 flex-1 sm:flex-initial"
          >
            <UserPlus className="mr-2 h-4 w-4" />
            Adicionar
          </Button>
          {onBulkAddUsers && (
            <Button
              onClick={onBulkAddUsers}
              size="sm"
              variant="outline"
              className="flex-1 sm:flex-initial"
            >
              <Users className="mr-2 h-4 w-4" />
              Adicionar Vários
            </Button>
          )}
        </div>
      </div>
      
      <div className="border rounded-md divide-y">
        {users.length > 0 ? (
          users.map(userProfile => (
            <div key={userProfile.id} className="p-3 sm:p-4 flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
              <div className="flex items-start gap-3 flex-1 min-w-0">
                {isMultiSelectMode && (
                  <Checkbox
                    checked={selectedUserIds.includes(userProfile.id)}
                    onCheckedChange={() => toggleUserSelection(userProfile.id)}
                    className="mt-1"
                  />
                )}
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
              </div>
              {!isMultiSelectMode && (
                <Button
                  variant="outline"
                  size="icon"
                  className="shrink-0 w-8 h-8 sm:w-10 sm:h-10"
                  onClick={() => onRemoveUser(userProfile.id)}
                  title="Remover usuário"
                >
                  <Trash className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                </Button>
              )}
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
