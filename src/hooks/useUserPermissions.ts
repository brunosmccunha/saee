import { useState, useEffect } from 'react';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/integrations/supabase/client';
import { PermissionType } from '@/types/permissionGroups';

export const useUserPermissions = () => {
  const { user } = useAuth();
  const [permissions, setPermissions] = useState<PermissionType[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchUserPermissions = async () => {
      if (!user?.email) {
        setPermissions([]);
        setLoading(false);
        return;
      }

      try {
        // Buscar o usuário pelo email
        const { data: userData, error: userError } = await supabase
          .from('users')
          .select('id')
          .eq('email', user.email)
          .single();

        if (userError) throw userError;
        if (!userData) {
          setPermissions([]);
          setLoading(false);
          return;
        }

        // Buscar todos os perfis do usuário
        const { data: userProfilesData, error: profilesError } = await supabase
          .from('user_profiles')
          .select(`
            profile_id,
            profiles!inner (
              id,
              name,
              group_id
            )
          `)
          .eq('user_id', userData.id);

        if (profilesError) throw profilesError;

        if (!userProfilesData || userProfilesData.length === 0) {
          setPermissions([]);
          setLoading(false);
          return;
        }

        // Buscar todas as permissões de todos os perfis do usuário
        const profileIds = userProfilesData.map(up => up.profile_id);
        
        const { data: permissionsData, error: permissionsError } = await supabase
          .from('permissions')
          .select('permission')
          .in('profile_id', profileIds);

        if (permissionsError) throw permissionsError;

        // Remover duplicatas e armazenar permissões únicas
        const uniquePermissions = Array.from(
          new Set(permissionsData?.map(p => p.permission) || [])
        ) as PermissionType[];

        setPermissions(uniquePermissions);
      } catch (error) {
        console.error('Erro ao buscar permissões:', error);
        setPermissions([]);
      } finally {
        setLoading(false);
      }
    };

    fetchUserPermissions();
  }, [user?.email]);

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
