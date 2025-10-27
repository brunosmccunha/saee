import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { RAIModule, RAIModuleData } from '@/types/raiTypes';

export const useRAIModule = (raiId: string) => {
  const [module, setModule] = useState<RAIModule | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchModule = useCallback(async () => {
    if (!raiId) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('rai_modules')
        .select('*')
        .eq('rai_id', raiId)
        .eq('module_number', 1)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      setModule(data as any);
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar módulo",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [raiId, toast]);

  const saveModule = useCallback(async (moduleData: RAIModuleData, completed: boolean = false) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const { data, error } = await supabase
        .from('rai_modules')
        .upsert({
          rai_id: raiId,
          module_number: 1,
          module_data: moduleData as any,
          completed: completed,
          last_updated_by: userRecord?.id
        } as any, { onConflict: 'rai_id,module_number' })
        .select()
        .single();

      if (error) throw error;

      // Registrar no histórico de edições
      const { error: historyError } = await supabase
        .from('module_edit_history')
        .insert({
          module_type: 'rai',
          module_id: data.id,
          editor_id: userRecord?.id,
          fields_edited: {
            completed: completed,
            fields_count: Object.keys(moduleData).length
          }
        });

      if (historyError) {
        console.warn('Erro ao registrar histórico:', historyError);
      }

      toast({
        title: "Módulo salvo com sucesso"
      });

      fetchModule();
      return data;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar módulo",
        description: error.message
      });
      return null;
    }
  }, [raiId, fetchModule, toast]);

  useEffect(() => {
    fetchModule();
  }, [fetchModule]);

  return {
    module,
    loading,
    fetchModule,
    saveModule
  };
};
