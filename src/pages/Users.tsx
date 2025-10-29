
import React, { useState } from 'react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { UsersTable } from '@/components/users/UsersTable';
import { UsersHeader } from '@/components/users/UsersHeader';
import { UsersFilters } from '@/components/users/UsersFilters';
import { NewUserForm } from '@/components/users/NewUserForm';
import { EditUserDialog } from '@/components/users/EditUserDialog';
import { UserDetailsDialog } from '@/components/users/UserDetailsDialog';
import { DeleteUserDialog } from '@/components/users/DeleteUserDialog';
import { LinkResponsibleDialog } from '@/components/users/LinkResponsibleDialog';
import { useUsers, User } from '@/hooks/useUsers';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';

const Users: React.FC = () => {
  const { users, loading, createUser, updateUser, deleteUser } = useUsers();
  const [showNewUserForm, setShowNewUserForm] = useState(false);
  const [showEditDialog, setShowEditDialog] = useState(false);
  const [showDetailsDialog, setShowDetailsDialog] = useState(false);
  const [showDeleteDialog, setShowDeleteDialog] = useState(false);
  const [showLinkDialog, setShowLinkDialog] = useState(false);
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filters, setFilters] = useState({
    search: '',
    type: '',
  });
  const { toast } = useToast();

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
        toast({
          title: "Usuário excluído",
          description: "Usuário excluído com sucesso",
        });
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  // Filter users based on search and type
  const filteredUsers = users.filter(user => {
    const matchesSearch = !filters.search || 
      user.name.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.email.toLowerCase().includes(filters.search.toLowerCase()) ||
      user.identifier.includes(filters.search);
    
    const matchesType = !filters.type || user.type === filters.type;
    
    return matchesSearch && matchesType;
  });

  return (
    <MainLayout>
      <div className="space-y-4 sm:space-y-6">
        <UsersHeader 
          onAddClick={handleAddUser}
          onManageLinksClick={() => setShowLinkDialog(true)}
        />
        
        <Card className="p-4 sm:p-6">
          <UsersFilters 
            filters={filters}
            onFiltersChange={setFilters}
          />
        </Card>

        <Card className="p-4 sm:p-6">
          <UsersTable
            users={filteredUsers}
            loading={loading}
            onEdit={handleEditUser}
            onView={handleViewUser}
            onDelete={handleDeleteUser}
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
      </div>
    </MainLayout>
  );
};

export default Users;
