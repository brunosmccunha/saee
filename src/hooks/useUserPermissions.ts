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
        console.error('❌ Erro ao buscar permissões:', error);
        return [];
      }

      const perms = (data || []).map((r: any) => r.permission as PermissionType);
      console.log('🔐 Permissões carregadas para', user.email, ':', perms);
      return perms;
    },
    enabled: !!user?.email,
    staleTime: 5 * 60 * 1000, // 5 minutos (reduzido)
    gcTime: 10 * 60 * 1000, // 10 minutos (reduzido)
    refetchOnWindowFocus: true, // Ativar refetch ao focar janela
    refetchOnMount: true // Ativar refetch ao montar componente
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
