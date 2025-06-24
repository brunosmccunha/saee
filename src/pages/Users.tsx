
import React, { useState } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { UsersHeader } from '@/components/users/UsersHeader';
import { UsersFilters } from '@/components/users/UsersFilters';
import { UsersTable } from '@/components/users/UsersTable';
import { NewUserForm } from '@/components/users/NewUserForm';
import { DeleteUserDialog } from '@/components/users/DeleteUserDialog';
import { UserDetailsDialog } from '@/components/users/UserDetailsDialog';
import { useUsers, User } from '@/hooks/useUsers';

const Users = () => {
  const [showNewUserForm, setShowNewUserForm] = useState(false);
  const [userToDelete, setUserToDelete] = useState<User | null>(null);
  const [userToView, setUserToView] = useState<User | null>(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { users, loading, createUser, deleteUser } = useUsers();

  // Filter users based on search term and type
  const filteredUsers = users.filter(user => {
    const matchesSearch = user.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.identifier.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === 'all' || user.type === selectedType;
    
    return matchesSearch && matchesType;
  });

  const handleSearchChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleTypeChange = (value: string) => {
    setSelectedType(value);
  };

  const handleDeleteUser = (userId: string) => {
    const user = users.find(u => u.id === userId);
    if (user) {
      setUserToDelete(user);
    }
  };

  const handleDeleteConfirm = async () => {
    if (userToDelete) {
      await deleteUser(userToDelete.id);
      setUserToDelete(null);
    }
  };

  const handleViewUser = (user: User) => {
    setUserToView(user);
  };

  const handleCreateUser = async (userData: { name: string; type: string; identifier: string; email: string; password: string }) => {
    setIsSubmitting(true);
    try {
      const success = await createUser(userData);
      if (success) {
        setShowNewUserForm(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <MainLayout>
      <div className="space-y-6">
        <UsersHeader onAddUser={() => setShowNewUserForm(true)} />
        
        <UsersFilters
          searchTerm={searchTerm}
          selectedType={selectedType}
          onSearchChange={handleSearchChange}
          onTypeChange={handleTypeChange}
        />

        <UsersTable
          users={filteredUsers}
          loading={loading}
          onDelete={handleDeleteUser}
          onView={handleViewUser}
        />

        <NewUserForm
          isOpen={showNewUserForm}
          onOpenChange={setShowNewUserForm}
          onSubmit={handleCreateUser}
          isSubmitting={isSubmitting}
        />

        <DeleteUserDialog
          isOpen={!!userToDelete}
          onOpenChange={() => setUserToDelete(null)}
          onConfirm={handleDeleteConfirm}
        />

        <UserDetailsDialog
          open={!!userToView}
          onOpenChange={() => setUserToView(null)}
          user={userToView}
        />
      </div>
    </MainLayout>
  );
};

export default Users;
