
import React, { useState, useEffect } from 'react';
import MainLayout from '@/components/layout/MainLayout';
import { useToast } from '@/hooks/use-toast';
import { useUsers } from '@/hooks/useUsers';
import { UsersHeader } from '@/components/users/UsersHeader';
import { UsersFilters } from '@/components/users/UsersFilters';
import { UsersTable } from '@/components/users/UsersTable';
import { NewUserForm } from '@/components/users/NewUserForm';
import { DeleteUserDialog } from '@/components/users/DeleteUserDialog';
import { validateEmail, validateCPF, validatePassword } from '@/components/users/userUtils';

const Users: React.FC = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedType, setSelectedType] = useState('all');
  const [isNewUserDialogOpen, setIsNewUserDialogOpen] = useState(false);
  const [isDeleteDialogOpen, setIsDeleteDialogOpen] = useState(false);
  const [userToDelete, setUserToDelete] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { toast } = useToast();
  const { users, loading, fetchUsers, createUser, deleteUser } = useUsers();

  // Atualizar a lista quando o componente for montado
  useEffect(() => {
    fetchUsers();
  }, []);

  const handleSearch = (e: React.ChangeEvent<HTMLInputElement>) => {
    setSearchTerm(e.target.value);
  };

  const handleTypeFilter = (value: string) => {
    setSelectedType(value);
  };

  const handleNewUserSubmit = async (userData: {
    name: string;
    type: string;
    identifier: string;
    email: string;
    password: string;
  }) => {
    // Validações locais
    if (!userData.type) {
      toast({
        variant: "destructive",
        title: "Tipo de usuário obrigatório",
        description: "Por favor, selecione o tipo de usuário.",
      });
      return;
    }

    if (!userData.identifier) {
      toast({
        variant: "destructive",
        title: "Identificador obrigatório",
        description: "Por favor, informe o número de matrícula ou CPF.",
      });
      return;
    }

    if ((userData.type === 'Colaborador externo' || userData.type === 'Responsável') && !validateCPF(userData.identifier)) {
      toast({
        variant: "destructive",
        title: "CPF inválido",
        description: "O CPF deve conter 11 dígitos numéricos.",
      });
      return;
    }

    if (!userData.name) {
      toast({
        variant: "destructive",
        title: "Nome obrigatório",
        description: "Por favor, informe o nome do usuário.",
      });
      return;
    }

    if (!validateEmail(userData.email)) {
      toast({
        variant: "destructive",
        title: "E-mail inválido",
        description: "Por favor, informe um e-mail válido.",
      });
      return;
    }

    if (!validatePassword(userData.password)) {
      toast({
        variant: "destructive",
        title: "Senha inválida",
        description: "A senha deve ter pelo menos 8 caracteres, uma letra maiúscula, uma minúscula, um número e um caractere especial.",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      // Chamar a função de criação de usuário que interage com o Supabase
      const success = await createUser({
        name: userData.name,
        type: userData.type,
        identifier: userData.identifier,
        email: userData.email,
        password: userData.password
      });

      if (success) {
        setIsNewUserDialogOpen(false);
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDeleteUser = async () => {
    if (!userToDelete) return;
    
    try {
      await deleteUser(userToDelete);
    } finally {
      setIsDeleteDialogOpen(false);
      setUserToDelete(null);
    }
  };

  // Filtragem dos dados
  const filteredData = users.filter(user => {
    const matchesSearch = 
      user.name.toLowerCase().includes(searchTerm.toLowerCase()) || 
      user.identifier.includes(searchTerm) ||
      user.email.toLowerCase().includes(searchTerm.toLowerCase());
    
    const matchesType = selectedType === 'all' || 
      user.type === selectedType;
    
    return matchesSearch && matchesType;
  });

  return (
    <MainLayout>
      <div className="space-y-6">
        <UsersHeader onAddUser={() => setIsNewUserDialogOpen(true)} />
        
        <UsersFilters 
          searchTerm={searchTerm}
          selectedType={selectedType}
          onSearchChange={handleSearch}
          onTypeChange={handleTypeFilter}
        />

        <div className="border rounded-md">
          <UsersTable 
            users={filteredData}
            loading={loading}
            onDelete={(userId) => {
              setUserToDelete(userId);
              setIsDeleteDialogOpen(true);
            }}
          />
        </div>
      </div>

      <NewUserForm 
        isOpen={isNewUserDialogOpen} 
        onOpenChange={setIsNewUserDialogOpen}
        onSubmit={handleNewUserSubmit}
        isSubmitting={isSubmitting}
      />

      <DeleteUserDialog 
        isOpen={isDeleteDialogOpen}
        onOpenChange={setIsDeleteDialogOpen}
        onConfirm={handleDeleteUser}
      />
    </MainLayout>
  );
};

export default Users;
