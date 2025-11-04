import { useState, useEffect, useCallback, useRef } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEAModule, PEAModuleData } from '@/types/peaTypes';

export const usePEAModule = (peaId: string) => {
  const [module, setModule] = useState<PEAModule | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();
  const abortControllerRef = useRef<AbortController | null>(null);
  const isFetchingRef = useRef(false);

  const fetchModule = useCallback(async () => {
    if (!peaId) return;
    
    // 1. PRIMEIRO: Verificar se já está fetching
    if (isFetchingRef.current) {
      console.log('⏭️ [usePEAModule] Fetch já em andamento, ignorando...');
      return;
    }
    
    // 2. SEGUNDO: Marcar como fetching IMEDIATAMENTE
    isFetchingRef.current = true;
    
    let timeoutId: NodeJS.Timeout | undefined;
    
    try {
      // 3. TERCEIRO: Debounce DENTRO do try
      await new Promise(resolve => setTimeout(resolve, 100));
      
      // 4. QUARTO: Cancelar requisição anterior se existir
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
      
      // 5. QUINTO: Criar novo controller e executar query
      abortControllerRef.current = new AbortController();
      timeoutId = setTimeout(() => {
        abortControllerRef.current?.abort();
      }, 10000); // 10 segundos de timeout
      
      setLoading(true);
      console.log('🔍 [usePEAModule] Iniciando fetch do módulo PEA:', peaId);
      
      const startTime = performance.now();
      
      const { data, error } = await supabase
        .from('pea_modules')
        .select('*')
        .eq('pea_id', peaId)
        .eq('module_number', 1)
        .abortSignal(abortControllerRef.current.signal)
        .maybeSingle();

      const duration = performance.now() - startTime;
      console.log(`✅ [usePEAModule] Módulo carregado em ${duration.toFixed(0)}ms`);

      if (error && error.code !== 'PGRST116') throw error;
      setModule(data as any);
      
      if (timeoutId) clearTimeout(timeoutId);
    } catch (error: any) {
      if (timeoutId) clearTimeout(timeoutId);
      
      if (error.name === 'AbortError') {
        console.error('⏱️ [usePEAModule] Timeout ao carregar módulo');
        toast({
          variant: "destructive",
          title: "Tempo esgotado",
          description: "A requisição demorou muito. Tente novamente."
        });
      } else {
        console.error('❌ [usePEAModule] Erro ao carregar módulo:', error);
        toast({
          variant: "destructive",
          title: "Erro ao carregar módulo",
          description: error.message
        });
      }
    } finally {
      isFetchingRef.current = false;
      setLoading(false);
    }
  }, [peaId, toast]);

  const saveModule = useCallback(async (moduleData: PEAModuleData, completed: boolean = false) => {
    try {
      const { data: userData } = await supabase.auth.getUser();
      const { data: userRecord } = await supabase
        .from('users')
        .select('id, name, email')
        .eq('email', userData.user?.email)
        .single();

      let enrichedModuleData = { ...moduleData };

      if (completed && userRecord) {
        const { data: peaData } = await supabase
          .from('peas')
          .select('pei_discipline_id')
          .eq('id', peaId)
          .single();

        const { data: peiDisciplineData } = await supabase
          .from('pei_disciplines')
          .select('discipline_id')
          .eq('id', peaData?.pei_discipline_id)
          .single();

        const { data: userDisciplineData } = await supabase
          .from('user_disciplines')
          .select('role')
          .eq('user_id', userRecord?.id)
          .eq('discipline_id', peiDisciplineData?.discipline_id)
          .maybeSingle();

        const existingSignatures = enrichedModuleData.assinaturas || [];
        
        const alreadySigned = existingSignatures.some(
          (sig: any) => sig.user_id === userRecord.id
        );

        if (!alreadySigned) {
          existingSignatures.push({
            user_id: userRecord.id,
            user_name: userRecord.name,
            user_email: userRecord.email,
            role: userDisciplineData?.role === 'substituto' ? 'docente_substituto' : 'docente_titular',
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
        .from('pea_modules')
        .upsert({
          pea_id: peaId,
          module_number: 1,
          module_data: enrichedModuleData as any,
          completed: completed,
          last_updated_by: userRecord?.id
        } as any, { onConflict: 'pea_id,module_number' })
        .select()
        .single();

      if (error) throw error;

      const peaUpdateData: any = {};

      if (moduleData.periodicidade_avaliacao) {
        peaUpdateData.periodicidade_avaliacao = moduleData.periodicidade_avaliacao;
      }

      // Atualizar status para "Concluído" quando o módulo for concluído
      if (completed) {
        peaUpdateData.status = 'Concluído';
      }

      // Só fazer update se houver dados para atualizar
      if (Object.keys(peaUpdateData).length > 0) {
        await supabase
          .from('peas')
          .update(peaUpdateData)
          .eq('id', peaId);
      }

      const { error: historyError } = await supabase
        .from('module_edit_history')
        .insert({
          module_type: 'pea',
          module_id: data.id,
          editor_id: userRecord?.id,
          fields_edited: {
            completed: completed,
            fields_count: Object.keys(moduleData).length,
            is_conclusion: completed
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
  }, [peaId, fetchModule, toast]);

  useEffect(() => {
    fetchModule();
  }, [fetchModule]);

  // Cleanup ao desmontar
  useEffect(() => {
    return () => {
      if (abortControllerRef.current) {
        abortControllerRef.current.abort();
      }
    };
  }, []);

  return {
    module,
    loading,
    fetchModule,
    saveModule
  };
};
