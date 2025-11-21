import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '@/context/AuthContext';
import { useConsolidatedPermissions } from './useConsolidatedPermissions';
import { useCurrentUserProfile } from './useCurrentUserProfile';

export const useDiagnosticPermissions = () => {
  const { user } = useAuth();
  const consolidatedPerms = useConsolidatedPermissions();
  const { profileData, loading: profileLoading } = useCurrentUserProfile();

  const { data: userProfiles, isLoading: profilesLoading } = useQuery({
    queryKey: ['user-diagnostic-profiles', user?.id],
    queryFn: async () => {
      if (!user?.id) return [];

      const { data, error } = await supabase
        .from('user_profiles')
        .select(`
          id,
          profile_id,
          created_at,
          profile:profiles(
            id,
            name,
            profile_type,
            group_id,
            group:groups(
              id,
              name
            ),
            permissions(
              permission
            )
          )
        `)
        .eq('user_id', user.id);

      if (error) throw error;
      return data || [];
    },
    enabled: !!user?.id,
    staleTime: 5 * 60 * 1000
  });

  const { data: rawRpcData, isLoading: rpcLoading } = useQuery({
    queryKey: ['diagnostic-rpc-data', user?.email],
    queryFn: async () => {
      if (!user?.email) return null;

      const { data, error } = await supabase.rpc('get_all_user_permissions_data', {
        user_email: user.email
      });

      if (error) throw error;
      return data;
    },
    enabled: !!user?.email,
    staleTime: 5 * 60 * 1000
  });

  return {
    // User info
    user,
    profileData,
    
    // Permissions data
    ...consolidatedPerms,
    
    // Profiles and groups
    userProfiles,
    
    // Raw RPC data
    rawRpcData,
    
    // Loading states
    loading: consolidatedPerms.loading || profileLoading || profilesLoading || rpcLoading
  };
};
