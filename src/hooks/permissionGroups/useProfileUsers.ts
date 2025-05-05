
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
      console.log('Buscando usuários para o perfil:', profileId);
      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          id, 
          user_id, 
          profile_id, 
          created_at
        `)
        .eq('profile_id', profileId);

      if (error) {
        console.error('Erro ao buscar usuários do perfil:', error);
        throw error;
      }
      
      console.log('Usuários encontrados:', data);
      
      // Obter detalhes dos usuários
      const usersWithDetails = await Promise.all(data.map(async (userProfile) => {
        try {
          // Buscar informações do usuário real no banco de dados
          const { data: userData, error: userError } = await supabase
            .from('users')
            .select('*')
            .eq('id', userProfile.user_id)
            .single();
          
          if (userError) throw userError;
          
          return {
            ...userProfile,
            user: userData ? {
              id: userData.id,
              name: userData.name,
              identifier: userData.identifier,
              email: userData.email
            } : undefined
          };
        } catch (err) {
          console.error('Erro ao buscar detalhes do usuário:', err);
          // Fallback para dados fictícios se o usuário real não for encontrado
          return {
            ...userProfile,
            user: {
              id: userProfile.user_id,
              name: `Usuário ${userProfile.user_id.substring(0, 4)}`,
              identifier: `ID-${userProfile.user_id.substring(0, 6)}`,
              email: `usuario-${userProfile.user_id.substring(0, 4)}@exemplo.com`
            }
          };
        }
      }));
      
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
      console.log('Adicionando usuário ao perfil:', userId, profileId);
      
      // Verificar se o usuário é válido na tabela auth.users
      const { data: authUser, error: authUserError } = await supabase.auth
        .admin.getUserById(userId);
      
      if (authUserError) {
        console.error('Erro ao verificar usuário no auth:', authUserError);
        
        // Se não encontrou no auth, tentar criar o usuário no auth
        // Obter os dados do usuário da tabela users
        const { data: userData, error: userDataError } = await supabase
          .from('users')
          .select('*')
          .eq('id', userId)
          .single();
        
        if (userDataError) {
          console.error('Erro ao buscar dados do usuário:', userDataError);
          toast({
            variant: "destructive",
            title: "Usuário não encontrado",
            description: "Não foi possível encontrar o usuário no sistema.",
          });
          return false;
        }
        
        // Gerar uma senha temporária aleatória
        const tempPassword = Math.random().toString(36).slice(-8) + 
                            Math.random().toString(36).toUpperCase().slice(-2) + 
                            "!2@";
        
        // Criar o usuário no auth com os dados existentes
        const { error: signUpError } = await supabase.auth.signUp({
          email: userData.email,
          password: tempPassword,
          options: {
            data: {
              name: userData.name,
            },
            emailRedirectTo: window.location.origin,
          },
        });
        
        if (signUpError) {
          console.error('Erro ao criar usuário no auth:', signUpError);
          toast({
            variant: "destructive",
            title: "Erro ao sincronizar usuário",
            description: "Não foi possível criar o usuário no sistema de autenticação.",
          });
          return false;
        }
      }
      
      // Verificar se o usuário já está associado ao perfil
      const { data: existingUsers, error: checkError } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('profile_id', profileId)
        .eq('user_id', userId);

      if (checkError) {
        console.error('Erro ao verificar usuário existente:', checkError);
        throw checkError;
      }

      if (existingUsers && existingUsers.length > 0) {
        toast({
          variant: "destructive",
          title: "Usuário já adicionado",
          description: "Este usuário já está associado a este perfil.",
        });
        return false;
      }

      // Inserir o usuário no perfil
      const { error } = await supabase
        .from('user_profiles')
        .insert([{ profile_id: profileId, user_id: userId }]);

      if (error) {
        console.error('Erro ao adicionar usuário ao perfil:', error);
        throw error;
      }
      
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
      console.log('Removendo usuário do perfil, id:', userProfileId);
      // Obter o perfil_id antes de remover para poder atualizar a lista depois
      const { data: userProfileData, error: fetchError } = await supabase
        .from('user_profiles')
        .select('profile_id')
        .eq('id', userProfileId)
        .single();

      if (fetchError) {
        console.error('Erro ao buscar informações do perfil:', fetchError);
        throw fetchError;
      }

      const profileId = userProfileData.profile_id;

      const { error } = await supabase
        .from('user_profiles')
        .delete()
        .eq('id', userProfileId);

      if (error) {
        console.error('Erro ao remover usuário do perfil:', error);
        throw error;
      }
      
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
      console.log('Buscando usuário pelo identificador:', identifier);
      
      // Buscar o usuário pelo identificador (matrícula/CPF)
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('identifier', identifier)
        .maybeSingle();
      
      if (userError) {
        throw userError;
      }
      
      if (userData) {
        console.log('Usuário encontrado:', userData);
        return {
          id: userData.id,
          name: userData.name,
          identifier: userData.identifier,
          email: userData.email
        };
      }
      
      toast({
        variant: "destructive",
        title: "Usuário não encontrado",
        description: "Nenhum usuário encontrado com este identificador.",
      });
      return null;
    } catch (error: any) {
      console.error('Erro ao buscar usuário:', error);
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
