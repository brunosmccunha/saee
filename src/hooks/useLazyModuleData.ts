import { useState } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface ModuleCache {
  [key: string]: any;
}

export const useLazyModuleData = () => {
  const [moduleCache, setModuleCache] = useState<ModuleCache>({});
  const [loadingModules, setLoadingModules] = useState<Set<number>>(new Set());
  const { toast } = useToast();

  const loadModule = async (paeeId: string, moduleNumber: number) => {
    const cacheKey = `${paeeId}-${moduleNumber}`;
    
    // Se já está no cache, retorna do cache
    if (moduleCache[cacheKey]) {
      console.log(`📦 Módulo ${moduleNumber} carregado do cache`);
      return moduleCache[cacheKey];
    }
    
    console.log(`🔄 Carregando módulo ${moduleNumber}...`);
    setLoadingModules(prev => new Set(prev).add(moduleNumber));
    
    try {
      const { data, error } = await supabase
        .from('paee_modules')
        .select('module_data, completed, updated_at')
        .eq('paee_id', paeeId)
        .eq('module_number', moduleNumber)
        .maybeSingle();
      
      if (error) throw error;
      
      console.log(`✅ Módulo ${moduleNumber} carregado`);
      
      // Armazenar no cache
      setModuleCache(prev => ({ ...prev, [cacheKey]: data }));
      
      return data;
    } catch (error: any) {
      console.error(`❌ Erro ao carregar módulo ${moduleNumber}:`, error);
      toast({
        variant: "destructive",
        title: `Erro ao carregar módulo ${moduleNumber}`,
        description: error.message
      });
      return null;
    } finally {
      setLoadingModules(prev => {
        const newSet = new Set(prev);
        newSet.delete(moduleNumber);
        return newSet;
      });
    }
  };

  return { loadModule, moduleCache, loadingModules };
};
