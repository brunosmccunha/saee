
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
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          id, 
          user_id, 
          profile_id, 
          created_at
        `)
        .eq('profile_id', profileId);

      if (error) throw error;
      
      // Obter detalhes dos usuários (mock para fins de demonstração)
      // Em um sistema real, você precisaria obter esses dados de uma tabela 'users' ou similar
      const usersWithDetails = data.map(userProfile => {
        // Simula o retorno de dados do usuário
        const mockUser = {
          id: userProfile.user_id,
          name: `Usuário ${userProfile.user_id.substring(0, 4)}`,
          identifier: `ID-${userProfile.user_id.substring(0, 6)}`,
          email: `usuario-${userProfile.user_id.substring(0, 4)}@exemplo.com`
        };
        
        return {
          ...userProfile,
          user: mockUser
        };
      });
      
      setUsers(usersWithDetails);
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
      // Verificar se o usuário já está associado ao perfil
      const { data: existingUsers, error: checkError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('profile_id', profileId)
        .eq('user_id', userId);

      if (checkError) throw checkError;

      if (existingUsers && existingUsers.length > 0) {
        toast({
          variant: "destructive", // Changed from "warning" to "destructive"
          title: "Usuário já adicionado",
          description: "Este usuário já está associado a este perfil.",
        });
        return false;
      }

      const { error } = await supabase
        .from('user_profiles')
        .insert([{ profile_id: profileId, user_id: userId }]);

      if (error) throw error;
      
      toast({
        title: "Usuário adicionado",
        description: "Usuário adicionado ao perfil com sucesso",
      });
      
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
      // Obter o perfil_id antes de remover para poder atualizar a lista depois
      const { data: userProfileData, error: fetchError } = await supabase
        .from('user_profiles')
        .select('profile_id')
        .eq('id', userProfileId)
        .single();

      if (fetchError) throw fetchError;

      const profileId = userProfileData.profile_id;

      const { error } = await supabase
        .from('user_profiles')
        .delete()
        .eq('id', userProfileId);

      if (error) throw error;
      
      toast({
        title: "Usuário removido",
        description: "Usuário removido do perfil com sucesso",
      });
      
      await fetchProfileUsers(profileId);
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
      // Simula a busca por um usuário por identificador (mock para demonstração)
      // Em um sistema real, você precisaria consultar uma tabela 'users' ou similar
      
      // Simular atraso de rede
      await new Promise(resolve => setTimeout(resolve, 500));
      
      // Gera um ID de usuário fictício baseado no identificador
      const mockUserId = `user-${new Date().getTime()}-${Math.floor(Math.random() * 1000)}`;
      
      // Verifica se o identificador tem pelo menos 4 caracteres (validação simples)
      if (identifier.length < 4) {
        return null; // Usuário não encontrado
      }
      
      // Retorna dados fictícios de usuário
      return {
        id: mockUserId,
        name: `Usuário ${identifier.substring(0, 4)}`,
        identifier: identifier,
        email: `usuario-${identifier.substring(0, 4)}@exemplo.com`
      };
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
