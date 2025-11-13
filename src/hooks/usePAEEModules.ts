import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';

interface PAEEModuleData {
  paee_id: string;
  modules: {
    [key: number]: {
      data: any;
      completed: boolean;
      updated_at: string;
    };
  };
}

export const usePAEEModules = (paeeId: string) => {
  const [modules, setModules] = useState<PAEEModuleData | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const { toast } = useToast();
  
  const loadModules = async () => {
    try {
      const { data, error } = await supabase
        .from('paee_modules')
        .select('*')
        .eq('paee_id', paeeId);
      
      if (error) throw error;
      
      const modulesMap = (data || []).reduce((acc, mod) => ({
        ...acc,
        [mod.module_number]: {
          data: mod.module_data,
          completed: mod.completed,
          updated_at: mod.updated_at
        }
      }), {});
      
      setModules({ paee_id: paeeId, modules: modulesMap });
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao carregar módulos",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  };
  
  const saveModule = useCallback(async (moduleNumber: number, data: any, completed: boolean = false) => {
    setSaving(true);
    
    // 🆕 Garantir duração mínima de 500ms para visibilidade
    const startTime = Date.now();
    
    // DEBUG: Log para rastrear o que está sendo salvo
    console.log('[usePAEEModules] Salvando módulo:', {
      moduleNumber,
      completed,
      hasData: !!data
    });
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('email', userData.user?.email)
        .single();

      let enrichedData = { ...data };

      // Se está concluindo, adicionar assinaturas
      if (completed && userRecord) {
        const existingSignatures = enrichedData.assinaturas || [];
        const alreadySigned = existingSignatures.some(
          (sig: any) => sig.user_id === userRecord.id
        );

        if (!alreadySigned) {
          existingSignatures.push({
            user_id: userRecord.id,
            user_name: userRecord.name,
            user_email: userRecord.email,
            role: 'responsavel_preenchimento',
            signed_at: new Date().toISOString()
          });
        }

        enrichedData = {
          ...data,
          assinaturas: existingSignatures,
          data_conclusao: new Date().toISOString(),
          concluido_por: userRecord.name
        };
      }

      const { data: savedModule, error } = await supabase
        .from('paee_modules')
        .upsert({
          paee_id: paeeId,
          module_number: moduleNumber,
          module_data: enrichedData,
          completed: completed,
          last_updated_by: userRecord?.id
        }, {
          onConflict: 'paee_id,module_number'
        })
        .select()
        .single();
      
      if (error) throw error;

      // 🆕 Registrar histórico de edição
      const changedFields = Object.keys(data);
      const { error: historyError } = await supabase
        .from('module_edit_history')
        .insert({
          module_type: 'paee',
          module_id: savedModule.id,
          editor_id: userRecord?.id,
          fields_edited: {
            module_number: moduleNumber,
            completed,
            fields_count: changedFields.length,
            is_conclusion: completed
          }
        });

      if (historyError) {
        console.warn('⚠️ Erro ao registrar histórico:', historyError);
      }
      
      setModules(prev => ({
        ...prev!,
        modules: {
          ...prev!.modules,
          [moduleNumber]: { data: enrichedData, completed, updated_at: new Date().toISOString() }
        }
      }));
      
      // 🆕 Garantir que o spinner seja visível por pelo menos 500ms
      const elapsed = Date.now() - startTime;
      if (elapsed < 500) {
        await new Promise(resolve => setTimeout(resolve, 500 - elapsed));
      }
      
      return true; // Indica que houve mudança
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar",
        description: error.message
      });
      return false;
    } finally {
      setSaving(false);
    }
  }, [paeeId, toast]);
  
  const markAsCompleted = async (moduleNumber: number) => {
    try {
      setSaving(true);
      
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id')
        .eq('email', userData.user?.email)
        .single();

      const currentModuleData = modules?.modules[moduleNumber]?.data || {};
      
      const { error } = await supabase
        .from('paee_modules')
        .upsert({
          paee_id: paeeId,
          module_number: moduleNumber,
          module_data: currentModuleData,
          completed: true,
          last_updated_by: userRecord?.id
        }, {
          onConflict: 'paee_id,module_number'
        });

      if (error) throw error;

      // Atualizar estado local imediatamente
      setModules((prev: any) => ({
        ...prev!,
        modules: {
          ...prev!.modules,
          [moduleNumber]: {
            ...prev!.modules[moduleNumber],
            completed: true
          }
        }
      }));

      // Recarregar módulos do banco
      await loadModules();

      toast({
        title: "Módulo concluído!",
        description: `Módulo ${moduleNumber} marcado como completo.`
      });

      return true;
    } catch (error: any) {
      console.error('Error marking module as completed:', error);
      toast({
        variant: "destructive",
        title: "Erro ao marcar módulo como completo",
        description: error.message
      });
      return false;
    } finally {
      setSaving(false);
    }
  };

  const closePAEE = async (reason: string) => {
    try {
      const { error } = await supabase
        .from('paees')
        .update({ 
          status: 'Não autorizado',
          updated_at: new Date().toISOString()
        })
        .eq('id', paeeId);

      if (error) throw error;

      toast({
        variant: "destructive",
        title: "PAEE encerrado",
        description: reason || "O PAEE foi encerrado."
      });

      return true;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao encerrar PAEE",
        description: error.message
      });
      return false;
    }
  };
  
  useEffect(() => {
    if (paeeId) loadModules();
  }, [paeeId]);
  
  return {
    modules,
    loading,
    saving,
    saveModule,
    markAsCompleted,
    closePAEE,
    refreshModules: loadModules
  };
};
