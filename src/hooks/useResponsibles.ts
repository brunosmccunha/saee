import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook seguro para buscar responsáveis usando view_responsibles
 * Substitui chamadas diretas a supabase.from('users').eq('type', 'Responsável')
 */
export const useResponsibles = () => {
  return useQuery({
    queryKey: ['responsibles'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('view_responsibles')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60 * 1000
  });
};
