import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { PermissionType } from '@/types/permissionGroups';
import { useQuery } from '@tanstack/react-query';

export const useUserPermissions = () => {
  const { user } = useAuth();

  const { data: permissions = [], isLoading: loading } = useQuery({
    queryKey: ['user-permissions', user?.email],
    queryFn: async () => {
      if (!user?.email) return [];

      const { data, error } = await supabase.rpc('get_user_permissions', {
        _user_email: user.email
      });

      if (error) {
        console.warn('Erro ao buscar permissões (fallback):', error);
        return [];
      }

      return (data || []).map((r: any) => r.permission as PermissionType);
    },
    enabled: !!user?.email,
    staleTime: 30 * 60 * 1000, // 30 minutos - cache agressivo
    gcTime: 60 * 60 * 1000, // 1 hora
    refetchOnWindowFocus: false,
    refetchOnMount: false
  });

  const hasPermission = (permission: PermissionType): boolean => {
    return permissions.includes(permission);
  };

  const hasAnyPermission = (permissionList: PermissionType[]): boolean => {
    return permissionList.some(p => permissions.includes(p));
  };

  return {
    permissions,
    loading,
    hasPermission,
    hasAnyPermission
  };
};
