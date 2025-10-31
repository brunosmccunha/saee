
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/types/permissionGroups';
import { UseProfilesReturn } from '@/types/permissionGroupsHelpers';
import { usePermissions } from './usePermissions';
import { DEFAULT_PERMISSIONS } from '@/constants/defaultPermissions';

export const useProfiles = (): UseProfilesReturn => {
  const [profiles, setProfiles] = useState<Profile[]>([]);
  const [selectedProfile, setSelectedProfile] = useState<Profile | null>(null);
  const [loading, setLoading] = useState(false);
  const { toast } = useToast();
  const { fetchPermissions } = usePermissions();

  // Fetch profiles for a specific group
  const fetchProfiles = async (groupId: string) => {
    setLoading(true);
    try {
      console.log('Buscando perfis para o grupo:', groupId);
      const { data: profilesData, error } = await supabase
        .from('profiles')
        .select(`
          *,
          users:user_profiles(count)
        `)
        .eq('group_id', groupId)
        .order('name');

      if (error) {
        console.error('Erro ao buscar perfis:', error);
        throw error;
      }
      
      // Mapear contagem de usuários sem adicionar campo users ao tipo Profile
      const profilesWithCount = (profilesData || []).map(profile => {
        const userCount = profile.users?.[0]?.count || 0;
        const { users, ...profileWithoutUsers } = profile;
        return {
          ...profileWithoutUsers,
          userCount
        } as Profile & { userCount: number };
      });
      
      console.log('Perfis encontrados:', profilesWithCount);
      setProfiles(profilesWithCount as Profile[]);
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

  // Select a profile and fetch its permissions
  const selectProfile = async (profile: Profile) => {
    try {
      console.log('Selecionando perfil:', profile);
      // Fetch permissions for this profile
      const permissions = await fetchPermissions(profile.id);
      
      // Update profile with permissions
      const updatedProfile = {
        ...profile,
        permissions
      };
      
      setSelectedProfile(updatedProfile);
      return updatedProfile;
    } catch (error) {
      console.error('Erro ao selecionar perfil:', error);
      return profile;
    }
  };

  // Apply default permissions based on profile name
  const applyDefaultPermissions = async (profileId: string, profileName: string) => {
    const defaultPerms = DEFAULT_PERMISSIONS[profileName] || [];
    
    if (defaultPerms.length > 0) {
      const permissionsToInsert = defaultPerms.map(perm => ({
        profile_id: profileId,
        permission: perm
      }));
      
      const { error } = await supabase
        .from('permissions')
        .insert(permissionsToInsert);
      
      if (error) {
        console.error('Erro ao aplicar permissões padrão:', error);
      } else {
        console.log(`Aplicadas ${defaultPerms.length} permissões padrão ao perfil ${profileName}`);
      }
    }
  };

  // Create a new profile
  const createProfile = async (name: string, groupId: string, profileType: 'student' | 'staff') => {
    try {
      console.log('Criando perfil:', name, 'para o grupo:', groupId, 'tipo:', profileType);
      const { data, error } = await supabase
        .from('profiles')
        .insert([{ group_id: groupId, name, profile_type: profileType }])
        .select();

      if (error) {
        console.error('Erro ao criar perfil:', error);
        throw error;
      }
      
      console.log('Perfil criado:', data);
      
      // Aplicar permissões padrão
      if (data?.[0]) {
        await applyDefaultPermissions(data[0].id, name);
      }
      
      toast({
        title: "Perfil criado",
        description: `Perfil ${name} criado com sucesso com permissões padrão`,
      });
      
      await fetchProfiles(groupId);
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

  // Update a profile
  const updateProfile = async (id: string, name: string, groupId: string, profileType: 'student' | 'staff') => {
    try {
      console.log('Atualizando perfil:', id, name, 'tipo:', profileType);
      
      // Get profile info
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_system_profile, name')
        .eq('id', id)
        .single();
      
      if (profile?.is_system_profile) {
        const isAdminGeralAdmin = await checkIsAdministracaoGeralAdmin();
        
        if (!isAdminGeralAdmin) {
          toast({
            variant: "destructive",
            title: "Perfil protegido",
            description: `O perfil "${profile.name}" só pode ser editado por administradores da Administração Geral`,
          });
          return null;
        }
      }
      
      const { data, error } = await supabase
        .from('profiles')
        .update({ name, profile_type: profileType, updated_at: new Date().toISOString() })
        .eq('id', id)
        .select();

      if (error) {
        console.error('Erro ao atualizar perfil:', error);
        throw error;
      }
      
      console.log('Perfil atualizado:', data);
      toast({
        title: "Perfil atualizado",
        description: `Perfil ${name} atualizado com sucesso`,
      });
      
      await fetchProfiles(groupId);
      return data?.[0] || null;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao atualizar perfil",
        description: error.message,
      });
      return null;
    }
  };

  // Check if is admin from Administração Geral
  const checkIsAdministracaoGeralAdmin = async () => {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user?.email) return false;
    
    const { data } = await supabase.rpc('is_administracao_geral_admin', {
      user_email: user.email
    });
    
    return data || false;
  };

  // Delete a profile
  const deleteProfile = async (id: string) => {
    try {
      console.log('Excluindo perfil:', id);
      
      // Get profile info
      const { data: profile } = await supabase
        .from('profiles')
        .select('is_system_profile, name, group_id')
        .eq('id', id)
        .single();
      
      if (profile?.is_system_profile) {
        const isAdminGeralAdmin = await checkIsAdministracaoGeralAdmin();
        
        if (!isAdminGeralAdmin) {
          toast({
            variant: "destructive",
            title: "Perfil protegido",
            description: `O perfil "${profile.name}" só pode ser excluído por administradores da Administração Geral`,
          });
          return { success: false, groupId: null };
        }
      }
      
      // Check if profile has users
      const { data: users, error: checkError } = await supabase
        .from('user_profiles')
        .select('id')
        .eq('profile_id', id);
        
      if (checkError) {
        console.error('Erro ao verificar usuários do perfil:', checkError);
        throw checkError;
      }
        
      if (users && users.length > 0) {
        toast({
          variant: "destructive",
          title: "Perfil possui usuários",
          description: `O perfil possui ${users.length} usuário(s) associado(s). Remova os usuários antes de excluir o perfil.`,
        });
        return { success: false, groupId: null };
      }
        
      const groupId = profile?.group_id || null;

      // Delete permissions first
      const { error: permError } = await supabase
        .from('permissions')
        .delete()
        .eq('profile_id', id);
        
      if (permError) {
        console.error('Erro ao excluir permissões do perfil:', permError);
        throw permError;
      }
        
      // Then delete profile
      const { error } = await supabase
        .from('profiles')
        .delete()
        .eq('id', id);

      if (error) {
        console.error('Erro ao excluir perfil:', error);
        throw error;
      }
        
      toast({
        title: "Perfil excluído",
        description: "Perfil excluído com sucesso",
      });
        
      if (selectedProfile?.id === id) {
        setSelectedProfile(null);
      }
        
      if (groupId) {
        await fetchProfiles(groupId);
      }
      return { success: true, groupId };
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir perfil",
        description: error.message,
      });
      return { success: false, groupId: null };
    }
  };

  // Delete multiple profiles
  const deleteMultipleProfiles = async (profileIds: string[]) => {
    try {
      console.log('Excluindo múltiplos perfis:', profileIds);
      
      const isAdminGeralAdmin = await checkIsAdministracaoGeralAdmin();
      let successCount = 0;
      let blockedBySystem = 0;
      let blockedByUsers = 0;
      let groupId: string | null = null;
      
      for (const id of profileIds) {
        // Get profile info
        const { data: profile } = await supabase
          .from('profiles')
          .select('is_system_profile, name, group_id')
          .eq('id', id)
          .single();
        
        if (!groupId && profile?.group_id) {
          groupId = profile.group_id;
        }
        
        // Check system profile protection
        if (profile?.is_system_profile && !isAdminGeralAdmin) {
          blockedBySystem++;
          continue;
        }
        
        // Check if profile has users
        const { data: users } = await supabase
          .from('user_profiles')
          .select('id')
          .eq('profile_id', id);
        
        if (users && users.length > 0) {
          blockedByUsers++;
          continue;
        }
        
        // Delete permissions first
        await supabase
          .from('permissions')
          .delete()
          .eq('profile_id', id);
        
        // Delete profile
        const { error } = await supabase
          .from('profiles')
          .delete()
          .eq('id', id);
        
        if (!error) {
          successCount++;
          if (selectedProfile?.id === id) {
            setSelectedProfile(null);
          }
        }
      }
      
      // Show results
      if (successCount > 0) {
        toast({
          title: "Perfis excluídos",
          description: `${successCount} perfil(is) excluído(s) com sucesso`,
        });
      }
      
      if (blockedBySystem > 0) {
        toast({
          variant: "destructive",
          title: "Perfis protegidos",
          description: `${blockedBySystem} perfil(is) de sistema não puderam ser excluídos. Apenas administradores da Administração Geral podem excluí-los.`,
        });
      }
      
      if (blockedByUsers > 0) {
        toast({
          variant: "destructive",
          title: "Perfis com usuários",
          description: `${blockedByUsers} perfil(is) possuem usuários associados. Remova os usuários antes de excluir.`,
        });
      }
      
      if (groupId) {
        await fetchProfiles(groupId);
      }
      
      return successCount > 0;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao excluir perfis",
        description: error.message,
      });
      return false;
    }
  };

  return {
    profiles,
    selectedProfile,
    loading,
    fetchProfiles,
    selectProfile,
    createProfile,
    updateProfile,
    deleteProfile,
    deleteMultipleProfiles
  };
};
