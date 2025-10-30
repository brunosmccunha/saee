
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { UserProfile } from '@/types/permissionGroups';
import { UseProfileUsersReturn } from '@/types/permissionGroupsHelpers';
import { fetchProfileUsers as fetchUsers } from './userUtils/fetchUsers';
import { addUserToProfile as addUser } from './userUtils/addUser';
import { addMultipleUsersToProfile as addMultipleUsers } from './userUtils/addMultipleUsers';
import { removeUserFromProfile as removeUser } from './userUtils/removeUser';
import { findUserByIdentifier as findUser } from './userUtils/findUser';

/**
 * Hook to manage users within permission profiles
 */
export const useProfileUsers = (): UseProfileUsersReturn => {
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch users for a specific profile
  const fetchProfileUsers = async (profileId: string) => {
    setLoading(true);
    try {
      const usersWithDetails = await fetchUsers(profileId);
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
    const success = await addUser(profileId, userId);
    if (success) {
      await fetchProfileUsers(profileId);
    }
    return success;
  };

  // Add multiple users to a profile
  const addMultipleUsersToProfile = async (profileId: string, userIds: string[]) => {
    const success = await addMultipleUsers(profileId, userIds);
    if (success) {
      await fetchProfileUsers(profileId);
    }
    return success;
  };

  // Remove a user from a profile
  const removeUserFromProfile = async (userProfileId: string) => {
    const result = await removeUser(userProfileId);
    if (result.success && result.profileId) {
      await fetchProfileUsers(result.profileId);
    }
    return result.success;
  };

  // Find a user by identifier (matrícula or CPF)
  const findUserByIdentifier = async (identifier: string) => {
    return await findUser(identifier);
  };

  // Remove multiple users from a profile
  const removeMultipleUsers = async (userProfileIds: string[]) => {
    try {
      let profileId: string | null = null;
      let successCount = 0;
      
      for (const userProfileId of userProfileIds) {
        const result = await removeUser(userProfileId);
        if (result.success) {
          successCount++;
          if (!profileId && result.profileId) {
            profileId = result.profileId;
          }
        }
      }
      
      if (successCount > 0) {
        toast({
          title: "Usuários removidos",
          description: `${successCount} usuário(s) removido(s) com sucesso`,
        });
      }
      
      if (profileId) {
        await fetchProfileUsers(profileId);
      }
      
      return successCount > 0;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao remover usuários",
        description: error.message,
      });
      return false;
    }
  };

  return {
    users,
    loading,
    fetchProfileUsers,
    addUserToProfile,
    addMultipleUsersToProfile,
    removeUserFromProfile,
    removeMultipleUsers,
    findUserByIdentifier
  };
};
