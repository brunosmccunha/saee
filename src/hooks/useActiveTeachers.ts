import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook seguro para buscar professores ativos usando view_active_teachers
 * Substitui chamadas diretas a supabase.from('users').eq('type', 'Docente')
 */
export const useActiveTeachers = () => {
  return useQuery({
    queryKey: ['active-teachers'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('view_active_teachers')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60 * 1000
  });
};
