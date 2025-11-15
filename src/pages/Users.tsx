
import React, { useState, useEffect } from 'react';
import { Card } from '@/components/ui/card';
import { UsersTable } from '@/components/users/UsersTable';
import { UsersHeader } from '@/components/users/UsersHeader';
import { UsersFilters } from '@/components/users/UsersFilters';
import { UsersPagination } from '@/components/users/UsersPagination';
import { NewUserForm } from '@/components/users/NewUserForm';
import { EditUserDialog } from '@/components/users/EditUserDialog';
import { UserDetailsDialog } from '@/components/users/UserDetailsDialog';
import { DeleteUserDialog } from '@/components/users/DeleteUserDialog';
import { LinkResponsibleDialog } from '@/components/users/LinkResponsibleDialog';
import { ResetUserPasswordDialog } from '@/components/users/ResetUserPasswordDialog';
import { RecoverUsersDialog } from '@/components/users/RecoverUsersDialog';
import { OrphanUsersAlert } from '@/components/users/OrphanUsersAlert';
import { PendingActivationCodesCard } from '@/components/users/PendingActivationCodesCard';
import GenerateActivationCodeDialog from '@/components/users/GenerateActivationCodeDialog';
import { useUsers, User, UsersSorting } from '@/hooks/useUsers';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';

const Users: React.FC = () => {
  const { 
    users, 
    totalCount, 
    totalPages, 
    loading, 
    fetchUsers, 
    createUser, 
    updateUser, 
    deleteUser, 
    resetUserPassword,
    getDesynchronizedUsers,
  } = useUsers();
  const [showNewUserForm, setShowNewUserForm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [showResetPasswordDialog, setShowResetPasswordDialog] = useState(false);
  const [showRecoverDialog, setShowRecoverDialog] = useState(false);
  const [showGenerateCodeDialog, setShowGenerateCodeDialog] = useState(false);
  const [desynchronizedCount, setDesynchronizedCount] = useState(0);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
  });
  const [sorting, setSorting] = useState<UsersSorting>({
    sortBy: 'created_at',
    sortOrder: 'desc'
  });
  const [pagination, setPagination] = useState({
    page: 1,
    pageSize: 20
  });
  const { toast } = useToast();

  // Fetch users when filters, sorting, or pagination change
  // Debounce search filter to avoid excessive queries
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      fetchUsers(
        pagination,
        sorting,
        { searchTerm: filters.search, typeFilter: filters.type }
      );
    }, filters.search ? 300 : 0); // 300ms debounce for search, immediate for other changes

    return () => clearTimeout(timeoutId);
  }, [pagination, sorting, filters]);

  useEffect(() => {
    loadDesynchronizedCount();
  }, []);

  const loadDesynchronizedCount = async () => {
    try {
      const data = await getDesynchronizedUsers();
      setDesynchronizedCount(data.length);
    } catch (error) {
      console.error('Erro ao carregar contagem de dessincronizados:', error);
    }
  };

  const handleAddUser = () => {
    setShowNewUserForm(true);
  };

  const handleEditUser = (user: User) => {
    setSelectedUser(user);
    setShowEditDialog(true);
  };

  const handleViewUser = (user: User) => {
    setSelectedUser(user);
    setShowDetailsDialog(true);
  };

  const handleDeleteUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setSelectedUser(user);
      setShowDeleteDialog(true);
    }
  };

  const handleResetPassword = async (user: User) => {
    // Verificar permissão antes de abrir o dialog
    const { data: canManage, error } = await supabase.rpc('can_manage_user', {
      target_user_id: user.id
    });

    if (error || !canManage) {
      toast({
        variant: "destructive",
        title: "Acesso negado",
        description: "Você não tem permissão para redefinir a senha deste usuário."
      });
      return;
    }

    setSelectedUser(user);
    setShowResetPasswordDialog(true);
  };

  const handleCreateUser = async (userData: {
    name: string;
    type: string;
    identifier: string;
    email: string;
    password: string;
  }) => {
    setIsSubmitting(true);
    try {
      const success = await createUser(userData);
      if (success) {
        setShowNewUserForm(false);
        setPagination({ ...pagination, page: 1 }); // Reset to first page
        toast({
          title: "Usuário criado",
          description: "Usuário criado com sucesso",
        });
      }
      return success;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleUpdateUser = async (userData: Partial<User>) => {
    if (!selectedUser) return false;
    
    setIsSubmitting(true);
    try {
      const success = await updateUser(selectedUser.id, userData);
      if (success) {
        toast({
          title: "Usuário atualizado",
          description: "Usuário atualizado com sucesso",
        });
      }
      return success;
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!selectedUser) return;
    
    setIsSubmitting(true);
    try {
      const success = await deleteUser(selectedUser.id);
      if (success) {
        setShowDeleteDialog(false);
        setSelectedUser(null);
        // Reload current page
        fetchUsers(pagination, sorting, { searchTerm: filters.search, typeFilter: filters.type });
        toast({
          title: "Usuário excluído",
          description: "Usuário excluído com sucesso",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSort = (column: UsersSorting['sortBy']) => {
    setSorting(prev => ({
      sortBy: column,
      sortOrder: prev.sortBy === column && prev.sortOrder === 'asc' ? 'desc' : 'asc'
    }));
    setPagination({ ...pagination, page: 1 }); // Reset to first page when sorting changes
  };

  const handlePageChange = (page: number) => {
    setPagination({ ...pagination, page });
  };

  const handlePageSizeChange = (pageSize: number) => {
    setPagination({ page: 1, pageSize });
  };

  const handleFiltersChange = (newFilters: { search: string; type: string }) => {
    setFilters(newFilters);
    setPagination({ ...pagination, page: 1 }); // Reset to first page when filters change
  };

  const handleGenerateCode = (user: User) => {
    setSelectedUser(user);
    setShowGenerateCodeDialog(true);
  };

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6 py-6">
        <UsersHeader 
          onAddClick={handleAddUser}
          onManageLinksClick={() => setShowLinkDialog(true)}
          onRecoverClick={() => setShowRecoverDialog(true)}
          desynchronizedCount={desynchronizedCount}
        />

        <OrphanUsersAlert />
        
        <PendingActivationCodesCard />
        
        <Card className="p-4 sm:p-6">
          <UsersFilters 
            filters={filters}
            onFiltersChange={handleFiltersChange}
          />
        </Card>

        <Card className="p-4 sm:p-6">
          <UsersTable
            users={users}
            loading={loading}
            sorting={sorting}
            onEdit={handleEditUser}
            onView={handleViewUser}
            onResetPassword={handleResetPassword}
            onGenerateCode={handleGenerateCode}
            onDelete={handleDeleteUser}
            onSort={handleSort}
          />
          
          <UsersPagination
            currentPage={pagination.page}
            totalPages={totalPages}
            totalCount={totalCount}
            pageSize={pagination.pageSize}
            onPageChange={handlePageChange}
            onPageSizeChange={handlePageSizeChange}
          />
        </Card>

        <NewUserForm
          open={showNewUserForm}
          onOpenChange={setShowNewUserForm}
          onSubmit={handleCreateUser}
          isSubmitting={isSubmitting}
        />

        <EditUserDialog
          open={showEditDialog}
          onOpenChange={setShowEditDialog}
          user={selectedUser}
          onSave={handleUpdateUser}
          isSubmitting={isSubmitting}
        />

        <UserDetailsDialog
          open={showDetailsDialog}
          onOpenChange={setShowDetailsDialog}
          user={selectedUser}
        />

        <DeleteUserDialog
          isOpen={showDeleteDialog}
          onOpenChange={setShowDeleteDialog}
          onConfirm={handleConfirmDelete}
        />

        <LinkResponsibleDialog
          open={showLinkDialog}
          onOpenChange={setShowLinkDialog}
        />

        <ResetUserPasswordDialog
          open={showResetPasswordDialog}
          onOpenChange={setShowResetPasswordDialog}
          user={selectedUser}
          onReset={resetUserPassword}
        />

        <RecoverUsersDialog
          open={showRecoverDialog}
          onOpenChange={setShowRecoverDialog}
          onRecoveryComplete={() => {
            fetchUsers(pagination, sorting, { searchTerm: filters.search, typeFilter: filters.type });
            loadDesynchronizedCount();
          }}
        />

        {selectedUser && (
          <GenerateActivationCodeDialog
            open={showGenerateCodeDialog}
            onOpenChange={setShowGenerateCodeDialog}
            userId={selectedUser.id}
            userEmail={selectedUser.email}
            userName={selectedUser.name}
          />
        )}
      </div>
    </MainLayout>
  );
};

export default Users;
