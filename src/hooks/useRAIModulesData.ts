import { useQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';

interface RAIModuleData {
  [raiId: string]: any;
}

export const useRAIModulesData = (raiIds: string[]) => {
  return useQuery({
    queryKey: ['rai-modules', raiIds],
    queryFn: async () => {
      if (raiIds.length === 0) return {};
      
      const { data, error } = await supabase
        .from('rai_modules')
        .select('*')
        .in('rai_id', raiIds);
      
      if (error) throw error;
      
      // Mapear por rai_id
      const moduleMap: RAIModuleData = {};
      data?.forEach(module => {
        moduleMap[module.rai_id] = module.module_data;
      });
      
      return moduleMap;
    },
    enabled: raiIds.length > 0
  });
};
