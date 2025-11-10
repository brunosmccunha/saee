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
    console.log('🚀 [usePEIModules] Iniciando fetch para peiId:', peiId);
    
    if (!peiId) {
      console.log('⚠️ [usePEIModules] peiId vazio, abortando');
      return;
    }
    
    try {
      setLoading(true);
      
      // Verificar token JWT do cliente
      const { data: { session } } = await supabase.auth.getSession();
      console.log('🔐 [usePEIModules] Token atual:', {
        email: session?.user?.email,
        exp: session?.expires_at,
        valid: session ? 'sim' : 'não',
        hasToken: !!session?.access_token
      });
      
      console.log('📊 [usePEIModules] Executando query...');
      
      const { data, error } = await supabase
        .from('pei_modules')
        .select('*')
        .eq('pei_id', peiId)
        .order('module_number');

      if (error) {
        console.error('❌ [usePEIModules] Erro na query:', error);
        throw error;
      }
      
      console.log('✅ [usePEIModules] Dados recebidos:', {
        count: data?.length || 0,
        modules: data?.map(m => m.module_number) || [],
        sampleData: data?.[0] ? `Módulo ${data[0].module_number}` : 'nenhum'
      });
      
      // Transformar array em objeto (padrão PAEE)
      const modulesMap = (data || []).reduce((acc, mod) => ({
        ...acc,
        [mod.module_number]: {
          data: mod.module_data,
          completed: mod.completed,
          updated_at: mod.updated_at
        }
      }), {});

      console.log('🗂️ [usePEIModules] Módulos transformados:', {
        keys: Object.keys(modulesMap),
        totalKeys: Object.keys(modulesMap).length,
        sample: modulesMap[7] ? 'Módulo 7 presente' : 'Módulo 7 ausente'
      });

      setModules({ pei_id: peiId, modules: modulesMap });
    } catch (error: any) {
      console.error('💥 [usePEIModules] Exceção capturada:', error);
      toast({
        variant: "destructive",
        title: "Erro ao carregar módulos",
        description: error.message
      });
    } finally {
      setLoading(false);
      console.log('🏁 [usePEIModules] Fetch finalizado');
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
        
        // 🚀 BULK UPDATE - 1 única requisição SQL otimizada
        const { data: result, error: bulkError } = await supabase
          .rpc('update_peas_modules_bulk', {
            p_discipline_ids: disciplineIds,
            p_module_number: moduleNumber
          });
        
        if (bulkError) {
          console.error('[usePEIModules] Erro no bulk update:', bulkError);
          throw bulkError;
        }
        
        console.log(`[usePEIModules] ${result?.[0]?.updated_count || 0} PEAs atualizados em bulk`);
      }

      console.log('[usePEIModules] Module saved successfully:', data);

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
