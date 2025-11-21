import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

/**
 * Hook seguro para buscar estudantes ativos usando view_active_students
 * Substitui chamadas diretas a supabase.from('users').eq('type', 'Estudante')
 */
export const useActiveStudents = () => {
  return useQuery({
    queryKey: ['active-students'],
    queryFn: async () => {
      const { data, error } = await supabase
        .from('view_active_students')
        .select('*')
        .order('name');
      
      if (error) throw error;
      return data || [];
    },
    staleTime: 5 * 60 * 1000
  });
};
