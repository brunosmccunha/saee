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
    const allModulesKey = `${paeeId}-all`;
    
    // Se já está no cache, retorna do cache
    if (moduleCache[cacheKey]) {
      console.log(`📦 Módulo ${moduleNumber} carregado do cache`);
      return moduleCache[cacheKey];
    }
    
    console.log(`🔄 Carregando todos os módulos do PAEE ${paeeId}...`);
    setLoadingModules(prev => new Set(prev).add(moduleNumber));
    
    try {
      // Se ainda não carregamos todos os módulos deste PAEE, carregar agora
      if (!moduleCache[allModulesKey]) {
        const { data: allModules, error } = await supabase
          .rpc('get_paee_modules_secure', { p_paee_id: paeeId });
        
        if (error) throw error;
        
        // Cachear todos os módulos de uma vez
        const newCache: ModuleCache = { [allModulesKey]: true };
        allModules?.forEach((mod: any) => {
          const key = `${paeeId}-${mod.module_number}`;
          newCache[key] = {
            module_data: mod.module_data,
            completed: mod.completed,
            updated_at: mod.updated_at
          };
          console.log(`✅ Módulo ${mod.module_number} cacheado:`, {
            hasData: !!mod.module_data,
            moduleDataKeys: mod.module_data ? Object.keys(mod.module_data) : [],
            completed: mod.completed
          });
        });
        
        setModuleCache(prev => ({ ...prev, ...newCache }));
      }
      
      // Retornar módulo específico do cache
      const moduleData = moduleCache[cacheKey];
      console.log(`📦 Módulo ${moduleNumber} retornado do cache:`, {
        hasData: !!moduleData,
        hasModuleData: !!moduleData?.module_data
      });
      
      return moduleData || null;
    } catch (error: any) {
      console.error(`❌ Erro ao carregar módulos:`, error);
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
