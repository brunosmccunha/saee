
import { useState, useEffect } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Group, Profile, Permission, UserProfile, PermissionType } from '@/types/permissionGroups';

export const usePermissionGroups = () => {
  const [groups, setGroups] = useState<Group[]>([]);
  const [selectedGroup, setSelectedGroup] = useState<Group | null>(null);
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [users, setUsers] = useState<UserProfile[]>([]);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();

  // Fetch all groups
  const fetchGroups = async () => {
    setLoading(true);
    try {
      const { data: groupsData, error } = await supabase
        .from('groups')
        .select('*')
        .order('name');

      if (error) throw error;
      setGroups(groupsData || []);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar grupos",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch profiles for a specific group
  const fetchProfiles = async (groupId: string) => {
    setLoading(true);
    try {
      const { data: profilesData, error } = await supabase
        .from('profiles')
        .select('*')
        .eq('group_id', groupId)
        .order('name');

      if (error) throw error;
      setProfiles(profilesData || []);
      setSelectedProfile(null);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar perfis",
        description: error.message,
      });
    } finally {
      setLoading(false);
    }
  };

  // Fetch permissions for a specific profile
  const fetchPermissions = async (profileId: string) => {
    try {
      const { data: permissionsData, error } = await supabase
        .from('permissions')
        .select('*')
        .eq('profile_id', profileId);

      if (error) throw error;
      return permissionsData || [];
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar permissões",
        description: error.message,
      });
      return [];
    }
  };

  // Fetch users for a specific profile
  const fetchProfileUsers = async (profileId: string) => {
    setLoading(true);
    try {
      const { data: usersData, error } = await supabase
        .from('user_profiles')
        .select(`
          *,
          user:user_id (
            id,
            email
          )
        `)
        .eq('profile_id', profileId);

      if (error) throw error;
      setUsers(usersData || []);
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

  // Select a group and fetch its profiles
  const selectGroup = (group: Group) => {
    setSelectedGroup(group);
    fetchProfiles(group.id);
  };

  // Select a profile and fetch its users
  const selectProfile = async (profile: Profile) => {
    // Fetch permissions for this profile
    const permissions = await fetchPermissions(profile.id);
    
    // Update profile with permissions
    const updatedProfile = {
      ...profile,
      permissions
    };
    
    setSelectedProfile(updatedProfile);
    fetchProfileUsers(profile.id);
  };

  // Create a new group
  const createGroup = async (name: string) => {
    try {
      const { data, error } = await supabase
        .from('groups')
        .insert([{ name }])
        .select();

      if (error) throw error;
      
      toast({
        title: "Grupo criado",
        description: `Grupo ${name} criado com sucesso`,
      });
      
      await fetchGroups();
      return data?.[0] || null;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar grupo",
        description: error.message,
      });
      return null;
    }
  };

  // Create a new profile
  const createProfile = async (groupId: string, name: string) => {
    try {
      const { data, error } = await supabase
        .from('profiles')
        .insert([{ group_id: groupId, name }])
        .select();

      if (error) throw error;
      
      toast({
        title: "Perfil criado",
        description: `Perfil ${name} criado com sucesso`,
      });
      
      if (selectedGroup?.id === groupId) {
        await fetchProfiles(groupId);
      }
      return data?.[0] || null;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao criar perfil",
        description: error.message,
      });
      return null;
    }
  };

  // Save permissions for a profile
  const savePermissions = async (profileId: string, permissions: PermissionType[]) => {
    try {
      // First delete all existing permissions
      const { error: deleteError } = await supabase
        .from('permissions')
        .delete()
        .eq('profile_id', profileId);

      if (deleteError) throw deleteError;

      // Then insert new permissions
      const permissionsToInsert = permissions.map(permission => ({
        profile_id: profileId,
        permission
      }));

      const { error: insertError } = await supabase
        .from('permissions')
        .insert(permissionsToInsert);

      if (insertError) throw insertError;
      
      toast({
        title: "Permissões salvas",
        description: "Permissões atualizadas com sucesso",
      });
      
      // Refresh profile data if it's the currently selected profile
      if (selectedProfile?.id === profileId) {
        const updatedPermissions = await fetchPermissions(profileId);
        setSelectedProfile(prev => 
          prev ? { ...prev, permissions: updatedPermissions } : null
        );
      }
      
      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar permissões",
        description: error.message,
      });
      return false;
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
      if (selectedProfile?.id === profileId) {
        await fetchProfileUsers(profileId);
      }
      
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
      
      // Refresh users list
      if (selectedProfile) {
        await fetchProfileUsers(selectedProfile.id);
      }
      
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
      // This assumes you have a way to look up users by identifier in your system
      const { data, error } = await supabase
        .from('users')  // This table might not exist - you'd need to create it or use a different approach
        .select('*')
        .eq('identifier', identifier)
        .single();

      if (error) throw error;
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Usuário não encontrado",
        description: error.message,
      });
      return null;
    }
  };

  // Load groups when the hook is first used
  useEffect(() => {
    fetchGroups();
  }, []);

  return {
    groups,
    selectedGroup,
    profiles,
    selectedProfile,
    users,
    loading,
    fetchGroups,
    selectGroup,
    selectProfile,
    createGroup,
    createProfile,
    savePermissions,
    addUserToProfile,
    removeUserFromProfile,
    findUserByIdentifier
  };
};
