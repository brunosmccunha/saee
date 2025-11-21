import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook seguro para buscar usuários por IDs usando RPC
 * Substitui chamadas diretas a supabase.from('users').in('id', ids)
 */
export const useUsersByIds = (userIds: string[] | undefined) => {
  return useQuery({
    queryKey: ['users-by-ids', userIds],
    queryFn: async () => {
      if (!userIds || userIds.length === 0) return [];
      
      const { data, error } = await supabase.rpc('get_users_by_ids', {
        user_ids: userIds
      });
      
      if (error) throw error;
      return data || [];
    },
    enabled: !!userIds && userIds.length > 0,
    staleTime: 5 * 60 * 1000
  });
};
