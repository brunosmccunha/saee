import { useState, useEffect, useCallback } from 'react';
import { supabase } from '@/integrations/supabase/client';
import { useToast } from '@/hooks/use-toast';
import { PEAModule, PEAModuleData } from '@/types/peaTypes';

export const usePEAModule = (peaId: string) => {
  const [module, setModule] = useState<PEAModule | null>(null);
  const [loading, setLoading] = useState(true);
  const { toast } = useToast();

  const fetchModule = useCallback(async () => {
    if (!peaId) return;
    
    try {
      setLoading(true);
      const { data, error } = await supabase
        .from('pea_modules')
        .select('*')
        .eq('pea_id', peaId)
        .eq('module_number', 1)
        .maybeSingle();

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
        // Buscar o role do usuário (titular ou substituto) na disciplina
        const { data: peaData } = await supabase
          .from('peas')
          .select('id, pei_discipline_id')
          .eq('id', peaId)
          .single();

        const { data: disciplineData } = await supabase
          .from('pei_disciplines')
          .select('discipline_id')
          .eq('id', peaData?.pei_discipline_id)
          .single();

        const { data: userDisciplineData } = await supabase
          .from('user_disciplines')
          .select('role')
          .eq('user_id', userRecord?.id)
          .eq('discipline_id', disciplineData?.discipline_id)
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

      // Atualizar também a tabela peas com periodicidade_avaliacao
      // Isso permite que o trigger validar_prazo_pea funcione corretamente
      if (moduleData.periodicidade_avaliacao) {
        const { error: peaUpdateError } = await supabase
          .from('peas')
          .update({
            periodicidade_avaliacao: moduleData.periodicidade_avaliacao
          })
          .eq('id', peaId);

        if (peaUpdateError) {
          console.warn('Erro ao atualizar periodicidade na tabela peas:', peaUpdateError);
        }
      }

      // Registrar no histórico de edições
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

  return {
    module,
    loading,
    fetchModule,
    saveModule
  };
};
