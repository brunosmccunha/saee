
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/integrations/supabase/client';
import { Permission, PermissionType } from '@/types/permissionGroups';
import { UsePermissionsReturn } from '@/types/permissionGroupsHelpers';

export const usePermissions = (): UsePermissionsReturn => {
  const { toast } = useToast();

  // Fetch permissions for a specific profile
  const fetchPermissions = async (profileId: string) => {
    try {
      console.log('Buscando permissões para o perfil:', profileId);
      const { data: permissionsData, error } = await supabase
        .from('permissions')
        .select('*')
        .eq('profile_id', profileId);

      if (error) {
        console.error('Erro ao buscar permissões:', error);
        throw error;
      }
      
      console.log('Permissões encontradas:', permissionsData);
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

  // Save permissions for a profile
  const savePermissions = async (profileId: string, permissions: PermissionType[]) => {
    try {
      console.log('Salvando permissões para o perfil:', profileId, permissions);
      // First delete all existing permissions
      const { error: deleteError } = await supabase
        .from('permissions')
        .delete()
        .eq('profile_id', profileId);

      if (deleteError) {
        console.error('Erro ao deletar permissões existentes:', deleteError);
        throw deleteError;
      }

      // Then insert new permissions
      const permissionsToInsert = permissions.map(permission => ({
        profile_id: profileId,
        permission
      }));

      const { error: insertError } = await supabase
        .from('permissions')
        .insert(permissionsToInsert);

      if (insertError) {
        console.error('Erro ao inserir novas permissões:', insertError);
        throw insertError;
      }
      
      toast({
        title: "Permissões salvas",
        description: "Permissões atualizadas com sucesso",
      });
      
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

  return {
    fetchPermissions,
    savePermissions
  };
};
