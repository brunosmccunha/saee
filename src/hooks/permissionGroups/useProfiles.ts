
import { useState } from 'react';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Profile } from '@/types/permissionGroups';
import { UseProfilesReturn } from '@/types/permissionGroupsHelpers';
import { usePermissions } from './usePermissions';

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
        .select('*')
        .eq('group_id', groupId)
        .order('name');

      if (error) {
        console.error('Erro ao buscar perfis:', error);
        throw error;
      }
      
      console.log('Perfis encontrados:', profilesData);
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

  // Create a new profile
  const createProfile = async (groupId: string, name: string) => {
    try {
      console.log('Criando perfil:', name, 'para o grupo:', groupId);
      const { data, error } = await supabase
        .from('profiles')
        .insert([{ group_id: groupId, name }])
        .select();

      if (error) {
        console.error('Erro ao criar perfil:', error);
        throw error;
      }
      
      console.log('Perfil criado:', data);
      toast({
        title: "Perfil criado",
        description: `Perfil ${name} criado com sucesso`,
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

  return {
    profiles,
    selectedProfile,
    loading,
    fetchProfiles,
    selectProfile,
    createProfile
  };
};
