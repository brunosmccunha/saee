import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import type { Database } from '@/integrations/supabase/types';

type PEIModule = Database['public']['Tables']['pei_modules']['Row'];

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
      const startTime = performance.now();
      
      const { data, error } = await supabase
        .rpc('get_pei_modules_secure', { p_pei_id: peiId });

      console.log(`⏱️ [usePEIModules] Módulos carregados em ${(performance.now() - startTime).toFixed(0)}ms`);

      if (error) {
        console.error('❌ [usePEIModules] Erro:', error);
        throw error;
      }
      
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
      console.error('❌ [usePEIModules] Erro:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar módulos",
        description: error.message
      });
    } finally {
      setLoading(false);
    }
  }, [peiId, toast]);

  const saveModule = useCallback(async (
    moduleNumber: number, 
    moduleData: any, 
    completed: boolean = false,
    silent: boolean = true
  ) => {
    console.log('[usePEIModules] Saving module:', {
      moduleNumber,
      moduleData,
      completed,
      silent,
      peiId
    });
    
    if (!silent) setSaving(true);
    
    
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('email', userData.user?.email)
        .single();

      // Se for módulo 8, sincronizar pei_disciplines
      if (moduleNumber === 8 && moduleData.disciplinas_selecionadas) {
        const { data: syncResult, error: syncError } = await supabase.rpc(
          'sync_pei_module8_disciplines',
          {
            p_pei_id: peiId,
            p_discipline_ids: moduleData.disciplinas_selecionadas,
            p_removed_by: userRecord?.id,
            p_removal_reason: moduleData.removal_reason || 'Remoção via módulo 8'
          }
        );

        if (syncError) {
          console.error('[usePEIModules] Sync error:', syncError);
          throw syncError;
        } else {
          console.log('[usePEIModules] Sync result:', syncResult);
        }
      }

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

      // ✅ Usar RPC segura em vez de upsert direto (bypassa RLS mantendo permissões)
      const { data, error } = await supabase
        .rpc('save_pei_module_secure', {
          p_pei_id: peiId,
          p_module_number: moduleNumber,
          p_module_data: enrichedModuleData,
          p_completed: completed
        })
        .returns<PEIModule>()
        .single();

      if (error) throw error;
      if (!data) throw new Error('Erro ao salvar módulo: dados não retornados');

      const savedModule = data as PEIModule;

      // 🆕 Registrar histórico de edição
      if (userRecord?.id) {
        const changedFields = Object.keys(moduleData);
        await supabase
          .from('module_edit_history')
          .insert({
            module_type: 'pei',
            module_id: savedModule.id,
            editor_id: userRecord.id,
            fields_edited: {
              module_number: moduleNumber,
              completed,
              fields_count: changedFields.length,
              is_conclusion: completed
            }
          });
      }

      // Atualizar timestamp do PEI e marcar PEAs para revisão
      await supabase
        .from('peis')
        .update({ updated_at: new Date().toISOString() })
        .eq('id', peiId);

      // ✅ Atualizar PEAs relacionados (não-bloqueante)
      const { data: peiDisciplines } = await supabase
        .from('pei_disciplines')
        .select('id')
        .eq('pei_id', peiId);

      if (peiDisciplines && peiDisciplines.length > 0) {
        const disciplineIds = peiDisciplines.map(d => d.id);

        const { data: result, error: bulkError } = await supabase.rpc('update_peas_modules_bulk', {
          p_discipline_ids: disciplineIds,
          p_module_number: moduleNumber
        });

        if (bulkError) {
          console.warn('[usePEIModules] Erro no bulk update (não crítico):', bulkError);
        } else {
          console.log(`[usePEIModules] ${result?.[0]?.updated_count || 0} PEAs atualizados em bulk`);
        }
      } else {
        console.log('[usePEIModules] PEI sem disciplinas, bulk update ignorado');
      }

      console.log('[usePEIModules] Module saved successfully:', savedModule);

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
      
      return savedModule;
    } catch (error: any) {
      toast({
        variant: "destructive",
        title: "Erro ao salvar módulo",
        description: error.message
      });
      return null;
    } finally {
      if (!silent) setSaving(false);
    }
  }, [peiId, fetchModules, toast]);

  useEffect(() => {
    console.log('🔄 [usePEIModules] useEffect disparado. peiId:', peiId);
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
