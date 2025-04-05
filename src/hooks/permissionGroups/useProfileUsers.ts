
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { UserProfile } from '@/types/permissionGroups';
import { UseProfileUsersReturn } from '@/types/permissionGroupsHelpers';

export const useProfileUsers = (): UseProfileUsersReturn => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch users for a specific profile
  const fetchProfileUsers = async (profileId: string) => {
    setLoading(true);
    try {
      const { data: usersData, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('profile_id', profileId);

      if (error) throw error;
      
      // Since we can't join with auth.users directly in the query,
      // we'll set the users data as is and handle the user information display separately
      setUsers(usersData as UserProfile[] || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar usuários",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Add a user to a profile
  const addUserToProfile = async (profileId: string, userId: string) => {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .insert([{ profile_id: profileId, user_id: userId }]);

      if (error) throw error;
      
      toast({
        title: "Usuário adicionado",
        description: "Usuário adicionado ao perfil com sucesso",
      });
      
      // Refresh users if it's the currently selected profile
      await fetchProfileUsers(profileId);
      
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao adicionar usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Remove a user from a profile
  const removeUserFromProfile = async (userProfileId: string) => {
    try {
      const { error } = await supabase
        .from('user_profiles')
        .delete()
        .eq('id', userProfileId);

      if (error) throw error;
      
      toast({
        title: "Usuário removido",
        description: "Usuário removido do perfil com sucesso",
      });
      
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover usuário",
        description: error.message,
      });
      return false;
    }
  };

  // Find a user by identifier (matrícula or CPF)
  const findUserByIdentifier = async (identifier: string) => {
    try {
      // Mock implementation since we don't have access to the users table
      // In a real implementation, this would need to be connected to a proper authentication system
      const mockUsers = [
        { id: 'usr-123', name: 'João Silva', email: 'joao@example.com', identifier: '12345678901' },
        { id: 'usr-456', name: 'Maria Oliveira', email: 'maria@example.com', identifier: '1234567' },
        { id: 'usr-789', name: 'Carlos Santos', email: 'carlos@example.com', identifier: '20210001' },
      ];
      
      const user = mockUsers.find(u => u.identifier === identifier);
      
      if (!user) {
        toast({
          variant: "destructive",
          title: "Usuário não encontrado",
          description: "Nenhum usuário encontrado com este identificador",
        });
        return null;
      }
      
      return user;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao buscar usuário",
        description: error.message,
      });
      return null;
    }
  };

  return {
    users,
    loading,
    fetchProfileUsers,
    addUserToProfile,
    removeUserFromProfile,
    findUserByIdentifier
  };
};
