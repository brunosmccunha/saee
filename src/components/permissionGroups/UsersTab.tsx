import React, { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Checkbox } from '@/components/ui/checkbox';
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog';
import { Trash, UserPlus, CheckSquare, Users } from 'lucide-react';
import { Profile, UserProfile } from '@/types/permissionGroups';
import { ProfileUsersFilters } from './ProfileUsersFilters';
import { ProfileUsersPagination } from './ProfileUsersPagination';
import { RemoveUserFromProfileDialog } from './RemoveUserFromProfileDialog';
import { useDialogActivity } from '@/hooks/useDialogActivity';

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
  const [userToRemove, setUserToRemove] = useState<{
    id: string;
    name: string;
  } | null>(null);
  const [showRemoveMultipleDialog, setShowRemoveMultipleDialog] = useState(false);

  useDialogActivity(!!userToRemove || showRemoveMultipleDialog);
  
  // Pagination and filtering state
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(20);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
    sortBy: 'name',
    sortOrder: 'asc' as 'asc' | 'desc'
  });

  // Reset page when filters change
  useEffect(() => {
    setCurrentPage(1);
  }, [filters.search, filters.type, filters.sortBy, filters.sortOrder]);

  // Filter users
  const filteredUsers = users.filter(userProfile => {
    const user = userProfile.user;
    
    // Search filter
    if (filters.search) {
      const searchLower = filters.search.toLowerCase();
      const matchesSearch = 
        user?.name?.toLowerCase().includes(searchLower) ||
        user?.email?.toLowerCase().includes(searchLower) ||
        user?.identifier?.toLowerCase().includes(searchLower);
      
      if (!matchesSearch) return false;
    }
    
    // Type filter
    if (filters.type && user?.type !== filters.type) {
      return false;
    }
    
    return true;
  });

  // Sort users
  const sortedUsers = [...filteredUsers].sort((a, b) => {
    const userA = a.user;
    const userB = b.user;
    let comparison = 0;

    switch (filters.sortBy) {
      case 'name':
        comparison = (userA?.name || '').localeCompare(userB?.name || '');
        break;
      case 'email':
        comparison = (userA?.email || '').localeCompare(userB?.email || '');
        break;
      case 'type':
        comparison = (userA?.type || '').localeCompare(userB?.type || '');
        break;
      case 'identifier':
        comparison = (userA?.identifier || '').localeCompare(userB?.identifier || '');
        break;
      case 'created_at':
        comparison = new Date(a.created_at).getTime() - new Date(b.created_at).getTime();
        break;
      default:
        comparison = 0;
    }

    return filters.sortOrder === 'asc' ? comparison : -comparison;
  });

  // Paginate users
  const totalCount = sortedUsers.length;
  const totalPages = Math.ceil(totalCount / pageSize);
  const startIndex = (currentPage - 1) * pageSize;
  const paginatedUsers = sortedUsers.slice(startIndex, startIndex + pageSize);

  const toggleUserSelection = (userId: string) => {
    setSelectedUserIds(prev => 
      prev.includes(userId) 
        ? prev.filter(id => id !== userId)
        : [...prev, userId]
    );
  };

  const handleSelectAll = () => {
    if (selectedUserIds.length === paginatedUsers.length) {
      setSelectedUserIds([]);
    } else {
      setSelectedUserIds(paginatedUsers.map(u => u.id));
    }
  };

  const handleRemoveClick = (userProfile: UserProfile) => {
    setUserToRemove({
      id: userProfile.id,
      name: userProfile.user?.name || 'Usuário'
    });
  };

  const handleConfirmRemove = () => {
    if (userToRemove) {
      onRemoveUser(userToRemove.id);
      setUserToRemove(null);
    }
  };

  const handleRemoveMultiple = () => {
    setShowRemoveMultipleDialog(true);
  };

  const confirmRemoveMultiple = () => {
    if (onRemoveMultipleUsers && selectedUserIds.length > 0) {
      onRemoveMultipleUsers(selectedUserIds);
      setSelectedUserIds([]);
      setIsMultiSelectMode(false);
      setShowRemoveMultipleDialog(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3">
        <div>
          <h3 className="text-base sm:text-lg font-medium">
            Usuários do Perfil: <span className="text-brasil-green">{selectedProfile?.name}</span>
          </h3>
          <p className="text-sm text-muted-foreground mt-1">
            {totalCount} {totalCount === 1 ? 'usuário' : 'usuários'}
            {totalCount !== users.length && ` (${users.length} no total)`}
          </p>
        </div>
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

      {/* Filters and Search */}
      <ProfileUsersFilters
        filters={filters}
        onFiltersChange={setFilters}
      />

      {/* Multi-select controls */}
      {isMultiSelectMode && (
        <div className="flex items-center justify-between p-4 bg-muted/50 rounded-lg">
          <div className="flex items-center gap-4">
            <Checkbox
              checked={selectedUserIds.length === paginatedUsers.length && paginatedUsers.length > 0}
              onCheckedChange={handleSelectAll}
            />
            <span className="text-sm font-medium">
              {selectedUserIds.length} selecionado(s) (página atual: {paginatedUsers.length})
            </span>
          </div>
        </div>
      )}
      
      {/* Users list */}
      <div className="border rounded-md divide-y">
        {paginatedUsers.length === 0 ? (
          <p className="text-center text-muted-foreground py-6 text-sm">
            {filters.search || filters.type
              ? "Nenhum usuário encontrado com esse critério" 
              : "Nenhum usuário encontrado neste perfil"
            }
          </p>
        ) : (
          paginatedUsers.map(userProfile => (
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
                  onClick={() => handleRemoveClick(userProfile)}
                  title="Remover usuário"
                >
                  <Trash className="h-3 w-3 sm:h-4 sm:w-4 text-destructive" />
                </Button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Pagination */}
      {totalCount > 0 && (
        <ProfileUsersPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalCount={totalCount}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
          onPageSizeChange={(size) => {
            setPageSize(size);
            setCurrentPage(1);
          }}
        />
      )}

      {/* Remove User Dialog */}
      <RemoveUserFromProfileDialog
        open={!!userToRemove}
        onOpenChange={(open) => !open && setUserToRemove(null)}
        onConfirm={handleConfirmRemove}
        userName={userToRemove?.name}
        profileName={selectedProfile?.name}
      />

      {/* Remove Multiple Users Dialog */}
      <AlertDialog open={showRemoveMultipleDialog} onOpenChange={setShowRemoveMultipleDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Confirmar remoção múltipla</AlertDialogTitle>
            <AlertDialogDescription>
              Tem certeza que deseja remover <strong>{selectedUserIds.length} usuário(s)</strong> do perfil <strong>{selectedProfile?.name}</strong>?
              <br /><br />
              Esta ação não pode ser desfeita e os usuários perderão todas as permissões associadas a este perfil.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancelar</AlertDialogCancel>
            <AlertDialogAction 
              onClick={confirmRemoveMultiple}
              className="bg-destructive hover:bg-destructive/90"
            >
              Remover {selectedUserIds.length} usuário(s)
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
};

export default UsersTab;
