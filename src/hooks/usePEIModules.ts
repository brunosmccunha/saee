import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PEIModulesData {
  pei_id: string;
  modules: {
    [key: number]: {
      data: any;
      completed: boolean;
      updated_at: string;
    };
  };
}

export const usePEIModules = (peiId: string) => {
  const [modules, setModules] = useState<PEIModulesData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();

  const fetchModules = useCallback(async () => {
    if (!peiId) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pei_modules')
        .select('*')
        .eq('pei_id', peiId)
        .order('module_number');

      if (error) throw error;
      
      // Transformar array em objeto (padrão PAEE)
      const modulesMap = (data || []).reduce((acc, mod) => ({
        ...acc,
        [mod.module_number]: {
          data: mod.module_data,
          completed: mod.completed,
          updated_at: mod.updated_at
        }
      }), {});

      setModules({ pei_id: peiId, modules: modulesMap });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar módulos",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [peiId, toast]);

  const saveModule = useCallback(async (moduleNumber: number, moduleData: any, completed: boolean = false) => {
    console.log('[usePEIModules] Saving module:', {
      moduleNumber,
      moduleData,
      completed,
      peiId
    });
    
    setSaving(true);
    
    // 🆕 Garantir duração mínima de 500ms para visibilidade
    const startTime = Date.now();
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('email', userData.user?.email)
        .single();

      let enrichedModuleData = { ...moduleData };

      if (completed && userRecord) {
        const existingSignatures = enrichedModuleData.assinaturas || [];
        
        const alreadySigned = existingSignatures.some(
          (sig: any) => sig.user_id === userRecord.id
        );

        if (!alreadySigned) {
          existingSignatures.push({
            user_id: userRecord.id,
            user_name: userRecord.name,
            user_email: userRecord.email,
            role: 'coordenador',
            signed_at: new Date().toISOString()
          });
        }

        enrichedModuleData = {
          ...moduleData,
          assinaturas: existingSignatures,
          data_conclusao: new Date().toISOString(),
          concluido_por: userRecord.name
        };
      }

      const { data, error } = await supabase
        .from('pei_modules')
        .upsert({
          pei_id: peiId,
          module_number: moduleNumber,
          module_data: enrichedModuleData,
          completed: completed,
          last_updated_by: userRecord?.id
        }, { onConflict: 'pei_id,module_number' })
        .select()
        .single();

      if (error) throw error;

      // Atualizar timestamp do PEI e marcar PEAs para revisão
      await supabase
        .from('peis')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', peiId);

      // Atualizar timestamp nos PEAs relacionados para notificar docentes
      const { data: peiDisciplines } = await supabase
        .from('pei_disciplines')
        .select('id')
        .eq('pei_id', peiId);

      if (peiDisciplines && peiDisciplines.length > 0) {
        const disciplineIds = peiDisciplines.map(d => d.id);
        
        // Buscar PEAs existentes para mesclar array de módulos
        const { data: existingPeas } = await supabase
          .from('peas')
          .select('id, pei_modules_updated')
          .in('pei_discipline_id', disciplineIds);
        
        // Para cada PEA, adicionar módulo ao array (sem duplicatas)
        for (const pea of existingPeas || []) {
          const currentModules = Array.isArray(pea.pei_modules_updated) 
            ? pea.pei_modules_updated as number[]
            : [];
          const updatedModules = Array.from(
            new Set([...currentModules, moduleNumber])
          ).sort((a, b) => a - b);
          
          await supabase
            .from('peas')
            .update({ 
              pei_updated_at: new Date().toISOString(),
              pei_modules_updated: updatedModules
            })
            .eq('id', pea.id);
        }
      }

      console.log('[usePEIModules] Module saved successfully:', data);
      
      // 🆕 Garantir que o spinner seja visível por pelo menos 500ms
      const elapsed = Date.now() - startTime;
      if (elapsed < 500) {
        await new Promise(resolve => setTimeout(resolve, 500 - elapsed));
      }

      // Atualizar estado local (padrão PAEE)
      setModules(prev => ({
        ...prev!,
        modules: {
          ...prev!.modules,
          [moduleNumber]: { 
            data: enrichedModuleData, 
            completed, 
            updated_at: new Date().toISOString() 
          }
        }
      }));
      
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar módulo",
        description: error.message
      });
      return null;
    } finally {
      setSaving(false);
    }
  }, [peiId, fetchModules, toast]);

  useEffect(() => {
    fetchModules();
  }, [fetchModules]);

  return {
    modules,
    loading,
    saving,
    fetchModules,
    saveModule
  };
};
